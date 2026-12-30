"""UI integration test with Firebase SDK doubles. No real accounts or network calls."""
from playwright.sync_api import sync_playwright
import os
from pathlib import Path

auth = """
export const initializeAuth=()=>({authStateReady:async()=>{},currentUser:null});
export const browserSessionPersistence={}, browserPopupRedirectResolver={};
export class GoogleAuthProvider {}
const user=verified=>({uid:'ownerDemo123',email:'test@example.invalid',emailVerified:verified,
 async reload(){this.emailVerified=true},async getIdToken(){}});
export const signInWithPopup=async a=>a.currentUser=user(true);
export const signInWithEmailAndPassword=signInWithPopup;
export const createUserWithEmailAndPassword=async a=>a.currentUser=user(false);
export const sendEmailVerification=async()=>{};
export const sendPasswordResetEmail=async()=>{};
export const onAuthStateChanged=(a,f)=>{queueMicrotask(()=>f(a.currentUser));return ()=>{}};
export const signOut=async a=>a.currentUser=null;
"""
database = """
const saved={}, listeners=new Map();
export const getDatabase=()=>({});
export const ref=(db,path)=>path;
export const get=async path=>({val:()=>saved[path]});
export const set=async(path,value)=>{const [group,id,key]=path.split('/');const team=saved[group+'/'+id]??={};if(value)team[key]=value;else delete team[key]};
export const serverTimestamp=()=>Date.now();
export const onValue=(path,cb,deny)=>{
 listeners.set(path,cb);
 if(path==='sheets/assignedOwner/ownerDemo123'){
   const sheet={revision:7,route:'West',service:'2026-12-30/Lunch',expires:Date.now()+60000,
     stops:[{label:'Sample driver stop',boxes:2}]};
   queueMicrotask(()=>cb({val:()=>sheet}));
   return ()=>listeners.delete(path);
 }
 if(path==='books/assignedOwner/head'){
   queueMicrotask(()=>cb({val:()=>7}));
   window.changeRevision=()=>cb({val:()=>8});
   return ()=>listeners.delete(path);
 }
 queueMicrotask(()=>cb({val:()=>path==='.info/connected'?true:path.startsWith('members/')?'delivery':saved[path]||null}));
 return ()=>listeners.delete(path);
};
export const update=async(path,patch)=>{
 const record=saved[path]??={entries:{}};
 record.head=patch.head;
 record.entries[patch.head]=patch['entries/'+patch.head];
 listeners.get(path)({val:()=>record});
};
"""
def serve(route):
    url=route.request.url
    if url.startswith('https://www.gstatic.com/firebasejs/'):
        body={'app':'export const initializeApp=()=>({});','auth':auth,'database':database}[url.split('firebase-')[-1][:-3]]
        return route.fulfill(body=body,content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'})
    if url.startswith('http://localhost:3000/'):
        file=Path('dist')/(url.split('/')[-1] or 'index.html')
        if file.is_file():
            return route.fulfill(path=file,content_type={'.js':'text/javascript','.css':'text/css','.html':'text/html'}[file.suffix])
    route.abort()

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel=os.environ.get('DABBABOLO_BROWSER','chrome'))
    for width in (1380,390):
        page=browser.new_page(viewport=dict(width=width,height=850))
        page.set_default_timeout(3500)
        page.route('**/*',serve)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://localhost:3000/')
        def hit(label):
            page.get_by_role('button',name=label,exact=True).last.click()
        def fill(name,value):
            page.locator('input[name='+name+']').fill(value)
        page.get_by_role('button',name='Skip intro').click()
        hit('Sign in')
        hit('Forgot password?')
        fill('email','test@example.invalid')
        hit('Send reset link')
        hit('Back to sign in')
        hit('Create account')
        fill('email','test@example.invalid')
        fill('password','synthetic-password')
        hit('Register and verify')
        hit('Check verification')
        hit('Manage my team')
        fill('member','kitchenDemo123')
        hit('Review access')
        hit('Grant access')
        hit('Revoke')
        hit('Revoke access')
        hit('Back')
        hit('Open my cloud kitchen')
        hit('New order')
        fill('name','CloudTest')
        fill('route','West')
        hit('Save order')
        page.get_by_text('CloudTest',exact=True).first.wait_for()
        assert not page.evaluate('JSON.stringify(localStorage).includes("CloudTest")')
        hit('Start prep')
        hit('Start prep')
        hit('Dispatch')
        hit('Pack')
        hit('Route sheets')
        fill('driver','outsideDriver123')
        hit('Review sheet')
        preview=page.locator('#dialog').inner_text()
        assert 'CloudTest' in preview and 'West' in preview and '₹' not in preview
        hit('Publish sheet')
        hit('Revoke sheet')
        hit('Confirm revocation')
        page.locator('input[name=driver]').wait_for()
        assert not page.get_by_role('button',name='Revoke sheet').count()
        hit('Close')
        hit('Team · owner')
        hit('Open another kitchen')
        fill('owner','differentOwner123')
        hit('Connect')
        hit('Board')
        assert page.get_by_role('button',name='New order').count()==0
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        hit('Team · delivery')
        hit('Sign out')
        hit('Sign in')
        hit('Continue with Google')
        hit('Open assigned route')
        fill('owner','assignedOwner')
        hit('View sheet')
        page.get_by_text('Sample driver stop',exact=True).wait_for()
        assert '₹' not in page.locator('#dialog').inner_text()
        page.evaluate('window.changeRevision()')
        page.get_by_text('Sheet unavailable.',exact=False).wait_for()
        assert 'Sample driver stop' not in page.locator('#dialog').inner_text()
        hit('Close')
        page.locator('#support [data-action=account]').click()
        hit('Open my cloud kitchen')
        page.get_by_text('CloudTest',exact=True).first.wait_for()
        assert not errors,errors
        print('Passed account UI',width)
        page.close()
    browser.close()
