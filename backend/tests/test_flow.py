import os,sys,secrets,tempfile
from pathlib import Path
from datetime import date,timedelta
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
with tempfile.TemporaryDirectory() as folder:
    preflight = "--check-postgres" in sys.argv
    if not preflight:
        os.environ.update(SECRET_KEY=secrets.token_hex(32),DATABASE_URL='sqlite:///'+str(Path(folder)/'test.db'))
    from app.main import app,engine
    from fastapi.testclient import TestClient
    from app.database.database import get_db
    from sqlalchemy.orm import Session
    from sqlalchemy import text
    from app.models.user import User
    run_id=secrets.token_hex(8)
    if preflight:
        if engine.dialect.name != "postgresql":
            raise RuntimeError("PostgreSQL expected")
        conn=engine.connect()
        tx=conn.begin()
        # All requests use the same outer transaction. Endpoint commits release
        # savepoints only. No test row can become visible to other connections.
        def isolated_session():
            with Session(bind=conn,autoflush=False,join_transaction_mode="create_savepoint") as db:
                yield db
        app.dependency_overrides[get_db]=isolated_session
    c=TestClient(app)
    auth={}
    def call(role,method,url,data=None,expected=200):
        r=c.request(method,url,headers=auth.get(role,{}),json=data)
        assert r.status_code==expected,(method,url,r.status_code,r.text[:130] if r.status_code>299 else '')
        return r.json()
    try:
        assert c.get('/healthz').status_code==200
        call(None,'GET','/api/donations/my',expected=401)
        for role in ['business','ngo','volunteer','individual','admin']:
            creds=dict(email=role+run_id+'@example.org',password=secrets.token_hex(10))
            info=dict(**creds,name='Test '+role,role=role,phone='0000000000',business_type='Restaurant',address='Example St',city='Pune',state='MH',pincode='411001',registration_number='TEST1',vehicle_type='Bike',vehicle_number='TEST01')
            call(None,'POST','/api/auth/register',info,400 if role=='admin' else 200)
            if role=='admin': continue
            login=call(None,'POST','/api/auth/login',creds)
            auth[role]={'Authorization':'Bearer '+login['access_token']}
            if role=='business': business_id=login['business']['id']
            assert login['user']['role']==role
            endpoint='donations/dashboard/my' if role=='business' else role+'/dashboard-stats'
            call(role,'GET','/api/'+endpoint)
            print(role,'registered, logged in and loaded dashboard')
        call('ngo','GET','/api/inventory/my',expected=403)
        item=dict(product_name='Rice',category='Produce',quantity='28',unit='kg',expiry_date=str(date.today()+timedelta(days=6)))
        call('business','POST','/api/inventory/',item)
        inv=call('business','GET','/api/inventory/my')
        assert len(inv)==1 and inv[0]['business_id']==business_id
        forecast=call('business','GET','/api/ml/forecast-surplus')
        assert len(forecast['forecast'])==7 and forecast['total_weekly_surplus_kg']>0
        print('Inventory ownership and forecast passed')
        did=call('business','POST',f"/api/inventory/{inv[0]['id']}/auto-donate")['donation_id']
        assert call('business','GET','/api/inventory/my')[0]['status']=='Donated'
        call('business','POST',f"/api/inventory/{inv[0]['id']}/auto-donate",expected=409)
        assert not call('business','GET','/api/ml/forecast-surplus')['forecast']
        assert any(row['id']==did for row in call('ngo','GET','/api/ngo/donations'))
        path=f'/api/ngo/donations/{did}'
        call('ngo','PUT',path+'/accept')
        call('ngo','PUT',path+'/accept',expected=409)
        job=f'/api/volunteer/tasks/{did}'
        claim=call('volunteer','PUT',job+'/accept')
        assert 'pickup_otp' not in claim
        pickup=call('business','GET','/api/donations/my')[0]['pickup_otp']
        delivery=call('ngo','GET','/api/ngo/donations/accepted')[0]['delivery_otp']
        assert pickup and delivery
        call('volunteer','POST',job+'/verify-delivery-otp',{'otp':delivery},409)
        call('volunteer','POST',job+'/verify-pickup-otp',{'otp':pickup})
        call('volunteer','POST',job+'/verify-delivery-otp',{'otp':delivery})
        assert call('business','GET','/api/donations/my')[0]['status']=='Completed'
        assert call('ngo','GET','/api/ngo/history')
        print('NGO acceptance, rider claim, pickup and handover passed')
    finally:
        c.close()
        if preflight:
            app.dependency_overrides.clear()
            tx.rollback()
            conn.close()
            with Session(engine) as db:
                assert not db.query(User).filter(User.email.like('%'+run_id+'@example.org')).first()
            print("PostgreSQL checks rolled back successfully")
        engine.dispose()
