import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {initializeAuth,browserSessionPersistence,browserPopupRedirectResolver,GoogleAuthProvider,
  signInWithPopup,createUserWithEmailAndPassword,sendEmailVerification,signInWithEmailAndPassword,
  sendPasswordResetEmail,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {getDatabase,ref,get,set,update,onValue,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js';
import {accountId,envelope,project,routeSheet} from './sync.js';
import {apply} from './service.js';

// Public web app identifiers. Database rules enforce access independently of this client.
const app=initializeApp({
  apiKey:'AIzaSyCN5cuC_fkoYzGtvvhdSFcDHPVG5-kTgVU',
  authDomain:'dabbabolo.firebaseapp.com',projectId:'dabbabolo',
  appId:'1:28284850368:web:1d13d64ba36e982417dd25',
  databaseURL:'https://dabbabolo-default-rtdb.firebaseio.com'
});
const auth=initializeAuth(app,{persistence:browserSessionPersistence,popupRedirectResolver:browserPopupRedirectResolver});
const database=getDatabase(app);
export const ready=auth.authStateReady();
export const current=()=>auth.currentUser;
export const logout=()=>signOut(auth);
export const google=()=>signInWithPopup(auth,new GoogleAuthProvider());
export const login=(email,pw)=>signInWithEmailAndPassword(auth,email,pw);
export const reset=email=>sendPasswordResetEmail(auth,email);
export const verify=()=>sendEmailVerification(current());
export async function register(email,pw){
  await createUserWithEmailAndPassword(auth,email,pw);
  await verify();
}
export async function refresh(){
  await current().reload();
  await current().getIdToken(true);
}
export function friendly(err){
  switch(err.code){
    case 'auth/too-many-requests':return 'Too many attempts. Wait and try again.';
    case 'auth/popup-blocked':return 'Allow the Google sign-in popup or use email.';
    case 'auth/popup-closed-by-user':return 'Google sign-in was cancelled.';
    case 'auth/invalid-credential':case 'auth/wrong-password':case 'auth/user-not-found':return 'Check your email and password or request a reset.';
    case 'auth/email-already-in-use':return 'Try signing in or resetting your password.';
    case 'auth/unauthorized-domain':return 'This website has not been authorized for Google sign-in.';
    case 'auth/operation-not-allowed':case 'auth/configuration-not-found':return 'This sign-in method is not enabled yet.';
    case 'auth/network-request-failed':return 'Check your connection and retry.';
    default:return err.code?'Could not complete the request. Check access and try again.':err.message;
  }
}
export const roster=async()=> (await get(ref(database,'members/'+current().uid))).val()||{};
export async function grant(uid,role){
  if(![null,'kitchen','delivery'].includes(role)||uid===current().uid)throw Error('Choose another team member.');
  await set(ref(database,'members/'+current().uid+'/'+accountId(uid)),role);
}

export function connect(owner,day,changed,failed){
  const actor=accountId(current().uid);
  accountId(owner);
  if(!current().emailVerified)throw Error('Verify your email first.');
  const path=ref(database,'books/'+owner),off=[];
  let view,busy=false,closed=false,role=owner===actor?'owner':null,online=false,latest;
  function close(){closed=true;off.splice(0).forEach(stop=>stop())}
  function abort(){if(!closed){close();failed()}}
  function show(){
    if(closed||busy||!role||latest===undefined)return;
    try{
      view=project(owner,latest,day,view);
      changed({...view,online,role,owner});
    }catch{abort()}
  }
  off.push(onAuthStateChanged(auth,u=>{if(u?.uid!==actor)abort()}));
  off.push(onValue(ref(database,'.info/connected'),s=>{online=s.val()===true;show()}));
  if(!role)off.push(onValue(ref(database,'members/'+owner+'/'+actor),s=>{
    if(!['kitchen','delivery'].includes(s.val()))return abort();
    role=s.val();show();
  },abort));
  off.push(onValue(path,s=>{latest=s.val();show()},abort));
  async function write(old,service,actions){
    if(!online||closed||busy||old!==view?.db||current()?.uid!==actor)throw Error('Reconnect or review the latest kitchen before saving.');
    const entry=envelope(role,actor,service,actions);
    actions.reduce((db,a)=>apply(db,service,a),old);
    const head=view.head+1;
    busy=true;
    try{
      // Security rules require both children in one atomic update and reject a stale head.
      await update(path,{head,['entries/'+head]:{...entry,at:serverTimestamp()}});
    }catch{
      throw Error('Change not saved. Check your role and the latest service, then retry.');
    }finally{
      busy=false;show();
    }
  }
  return {close,write};
}

const sheets=owner=>'sheets/'+accountId(owner);
export const assignments=async()=> (await get(ref(database,sheets(current().uid)))).val()||{};
export async function publishRoute(driver,rows,route,service,revision){
  const owner=current().uid;
  if(accountId(driver)===owner)throw Error('Use a separate driver account.');
  await set(ref(database,sheets(owner)+'/'+driver),routeSheet(rows,route,service,revision));
}
export const revokeRoute=driver=>set(ref(database,sheets(current().uid)+'/'+accountId(driver)),null);

export function watchRoute(owner,show,expired){
  const driver=current().uid;
  if(accountId(owner)===driver)throw Error('Enter the kitchen owner’s ID.');
  let closed=false,timer,online=false,head,headWatch=false,sheet;
  const off=[];
  function close(){
    closed=true;
    clearTimeout(timer);
    off.splice(0).forEach(unsubscribe=>unsubscribe());
  }
  function stop(){if(!closed){close();expired()}}
  function render(){
    if(closed||!online||!sheet||head===undefined)return;
    if(sheet.revision!==head||sheet.expires<=Date.now())return stop();
    show(sheet);
  }
  off.push(onAuthStateChanged(auth,user=>{if(user?.uid!==driver)stop()}));
  off.push(onValue(ref(database,'.info/connected'),snap=>{
    if(online&&!snap.val())return stop();
    online=snap.val()===true;
    render();
  }));
  off.push(onValue(ref(database,sheets(owner)+'/'+driver),snap=>{
    if(closed)return;
    sheet=snap.val();
    if(!sheet||sheet.expires<=Date.now())return stop();
    clearTimeout(timer);
    timer=setTimeout(stop,sheet.expires-Date.now());
    if(!headWatch){
      headWatch=true;
      off.push(onValue(ref(database,'books/'+owner+'/head'),rev=>{
        head=rev.val();
        render();
      },stop));
    }
    render();
  },stop));
  return close;
}
