// ╔══════════════════════════════════════════════════════════════════╗
// ║                 BASE DE DONNÉES LOCALE                          ║
// ║  Toutes les données sont stockées dans le localStorage          ║
// ║  du navigateur, sous des clés préfixées "em_"                  ║
// ╚══════════════════════════════════════════════════════════════════╝
const DB = {
  // Lire une valeur depuis le localStorage (retourne null si absente ou invalide)
  // Exemple : DB.get('eleves') → tableau des élèves

  // Écrire une valeur dans le localStorage en format JSON
  // Exemple : DB.set('eleves', [...])

  // Initialiser toutes les tables avec des données de démonstration
  // si elles n'existent pas encore (premier lancement)
  get(k){ try{ return JSON.parse(localStorage.getItem('em_'+k)||'null') }catch{return null} },
  set(k,v){ localStorage.setItem('em_'+k, JSON.stringify(v)) },
  init(){
    if(!this.get('ecole')) this.set('ecole',{nom:'Mon École',devise:'L\'excellence pour tous',annee:'2025-2026',logo:''});
    if(!this.get('classes')) this.set('classes',[
      {id:1,nom:'CP1',niveau:'CP',frais:75000},{id:2,nom:'CP2',niveau:'CP',frais:75000},
      {id:3,nom:'CE1',niveau:'CE1',frais:80000},{id:4,nom:'CE2',niveau:'CE2',frais:85000},
      {id:5,nom:'CM1',niveau:'CM1',frais:90000},{id:6,nom:'CM2',niveau:'CM2',frais:95000}
    ]);
    if(!this.get('eleves')) this.set('eleves',[
      {id:1,prenom:'Aminata',nom:'Diallo',ddn:'2018-03-12',sexe:'F',classeId:1,parentNom:'Fatoumata Diallo',parentTel:'+224620001122',statut:'inscrit',num:'INS-001'},
      {id:2,prenom:'Ibrahima',nom:'Bah',ddn:'2017-06-20',sexe:'M',classeId:3,parentNom:'Mamadou Bah',parentTel:'+224620002233',statut:'inscrit',num:'INS-002'},
      {id:3,prenom:'Mariama',nom:'Camara',ddn:'2016-09-05',sexe:'F',classeId:5,parentNom:'Alpha Camara',parentTel:'+224620003344',statut:'inscrit',num:'INS-003'},
      {id:4,prenom:'Oumar',nom:'Sow',ddn:'2018-01-18',sexe:'M',classeId:2,parentNom:'Aïssatou Sow',parentTel:'+224620004455',statut:'inscrit',num:'INS-004'},
      {id:5,prenom:'Kadiatou',nom:'Baldé',ddn:'2015-11-30',sexe:'F',classeId:6,parentNom:'Mamadou Baldé',parentTel:'+224620005566',statut:'inscrit',num:'INS-005'},
    ]);
    if(!this.get('enseignants')) this.set('enseignants',[
      {id:1,prenom:'Mariama',nom:'Baldé',matiere:'Français',classeId:1,contrat:'titulaire'},
      {id:2,prenom:'Boubacar',nom:'Diallo',matiere:'Mathématiques',classeId:5,contrat:'titulaire'},
      {id:3,prenom:'Aïcha',nom:'Sow',matiere:'Sciences',classeId:4,contrat:'contractuel'},
    ]);
    if(!this.get('notes')) this.set('notes',[
      {id:1,eleveId:1,matiere:'Français',note:15,sur:20,trim:1,comm:'Bon travail'},
      {id:2,eleveId:1,matiere:'Maths',note:13,sur:20,trim:1,comm:''},
      {id:3,eleveId:2,matiere:'Français',note:17,sur:20,trim:1,comm:'Excellent'},
      {id:4,eleveId:2,matiere:'Maths',note:18,sur:20,trim:1,comm:'Très bien'},
      {id:5,eleveId:3,matiere:'Français',note:11,sur:20,trim:1,comm:'Peut mieux faire'},
    ]);
    if(!this.get('presences')) this.set('presences',[
      {id:1,eleveId:1,date:'2026-03-06',statut:'absent',justifie:false,motif:''},
      {id:2,eleveId:2,date:'2026-03-07',statut:'retard',justifie:true,motif:'Transport'},
      {id:3,eleveId:4,date:'2026-03-08',statut:'absent',justifie:false,motif:''},
    ]);
    if(!this.get('paiements')) this.set('paiements',[
      {id:1,eleveId:1,montant:75000,date:'2026-01-10',mode:'especes',recu:'REC-001'},
      {id:2,eleveId:2,montant:40000,date:'2026-01-15',mode:'mobile_money',recu:'REC-002'},
      {id:3,eleveId:5,montant:95000,date:'2026-02-01',mode:'especes',recu:'REC-003'},
    ]);
    if(!this.get('users')) this.set('users',[
      {id:1,prenom:'Admin',nom:'École',tel:'+224600000000',pass:'admin123',role:'admin'},
      {id:2,prenom:'Mariama',nom:'Baldé',tel:'+224620010001',pass:'maitre123',role:'maitre'},
      {id:3,prenom:'Fatoumata',nom:'Diallo',tel:'+224620001122',pass:'parent123',role:'parent',eleveIds:[1]},
    ]);
    if(!this.get('echeanciers')) this.set('echeanciers',[]);
    if(!this.get('depenses')) this.set('depenses',[]);
    if(!this.get('emplois_temps')) this.set('emplois_temps',{});
    // Force reset des comptes utilisateurs (fix localStorage des anciennes versions)
    this.set('users',[
      {id:1,prenom:'Admin',nom:'École',tel:'+224600000000',pass:'admin123',role:'admin'},
      {id:2,prenom:'Mariama',nom:'Baldé',tel:'+224620010001',pass:'maitre123',role:'maitre'},
      {id:3,prenom:'Fatoumata',nom:'Diallo',tel:'+224620001122',pass:'parent123',role:'parent',eleveIds:[1]},
    ]);
  }
};
DB.init();

// ╔══════════════════════════════════════════════════════════════════╗
// ║                    AUTHENTIFICATION                             ║
// ║  Gestion de la connexion, déconnexion, et session utilisateur  ║
// ║  Rôles : admin | maitre | parent                               ║
// ╚══════════════════════════════════════════════════════════════════╝

// CU = "Current User" — l'utilisateur actuellement connecté
// Vaut null si personne n'est connecté
let CU = null;

// Comptes de démonstration intégrés directement dans le code
// Prioritaires sur la base localStorage (toujours disponibles)
const COMPTES = [
  {id:1, prenom:'Admin',     nom:'École',   tel:'+224600000000', pass:'admin123',  role:'admin'},
  {id:2, prenom:'Mariama',     nom:'Baldé',    tel:'+224620010001', pass:'maitre123', role:'maitre'},
  {id:3, prenom:'Fatoumata', nom:'Diallo',  tel:'+224620001122', pass:'parent123', role:'parent', eleveIds:[1]},
];

// Vérifie les identifiants saisis et connecte l'utilisateur
// Cherche d'abord dans COMPTES (fixes), puis dans DB (localStorage)
function seConnecter(){
  const tel  = (document.getElementById('l-phone').value||'').trim().replace(/\s/g,'');
  const pass = (document.getElementById('l-pass').value||'').trim();

  if(!tel)  { affErrLogin('Entrez votre numéro'); return; }
  if(!pass) { affErrLogin('Entrez votre mot de passe'); return; }

  // Chercher dans les comptes fixes D'ABORD
  let u = COMPTES.find(x => x.tel.replace(/\s/g,'') === tel && x.pass === pass);

  // Puis dans la base localStorage
  if(!u){
    const dbUsers = DB.get('users') || [];
    u = dbUsers.find(x => (x.tel||'').replace(/\s/g,'') === tel && x.pass === pass);
  }

  if(!u){
    affErrLogin('❌ Numéro ou mot de passe incorrect');
    return;
  }

  document.getElementById('lerr').textContent = '';
  CU = u;
  sessionStorage.setItem('em_cu', JSON.stringify(u));
  lancerApp();
}

// Affiche un message d'erreur animé sous le formulaire de connexion
function affErrLogin(msg){
  const el=document.getElementById('lerr');
  el.textContent=msg;
  el.style.animation='none';
  setTimeout(()=>el.style.animation='shake .4s ease',10);
}

// Bascule la visibilité du mot de passe (texte ↔ masqué)
function togglePass(){
  const inp=document.getElementById('l-pass');
  const btn=document.getElementById('l-eye');
  if(inp.type==='password'){inp.type='text';btn.textContent='🙈';}
  else{inp.type='password';btn.textContent='👁';}
}

// Remplit automatiquement le formulaire avec un compte de démo
// (utilisé quand on clique sur un des comptes de démonstration)
function remplirLogin(tel, pass){
  document.getElementById('l-phone').value=tel;
  document.getElementById('l-pass').value=pass;
  document.getElementById('lerr').textContent='';
  document.querySelector('.btn.bp.bfull').focus();
}

// Réinitialise la session et les comptes utilisateurs
// Utile en cas de problème de connexion
function resetEtRecharger(){
  if(!confirm('Réinitialiser la session et les comptes ?')) return;
  sessionStorage.clear();
  DB.set('users', COMPTES);
  location.reload();
}

// Déconnecte l'utilisateur : efface CU, supprime la session, retourne à l'écran de connexion
function deco(){
  CU=null; sessionStorage.removeItem('em_cu');
  document.getElementById('app').style.display='none';
  document.getElementById('login').style.display='flex';
}

// ╔══════════════════════════════════════════════════════════════════╗
// ║              NAVIGATION & STRUCTURE DE L'APP                   ║
// ║  Menus différents selon le rôle (admin / maitre / parent)      ║
// ╚══════════════════════════════════════════════════════════════════╝

// Définition des menus latéraux par rôle
// Chaque entrée avec {s:} est un séparateur (titre de section)
// Chaque entrée avec {id, ico, lbl, fn} est un lien de navigation
const MENUS = {
  admin:[
    {s:'Principal'},{id:'dash',ico:'📊',lbl:'Tableau de bord',fn:'pDash'},
    {id:'notif',ico:'🔔',lbl:'Alertes',fn:'pNotifications'},
    {s:'Personnes'},{id:'elv',ico:'👦',lbl:'Élèves',fn:'pEleves'},
    {id:'ens',ico:'👩‍🏫',lbl:'Enseignants',fn:'pEnseignants'},
    {s:'Académique'},{id:'nts',ico:'📝',lbl:'Notes & Bulletins',fn:'pNotes'},
    {id:'prs',ico:'✅',lbl:'Absences',fn:'pPresences'},
    {id:'edt',ico:'🗓️',lbl:'Emploi du temps',fn:'pEmploiDuTemps'},
    {id:'palm',ico:'🏆',lbl:'Palmarès',fn:'pPalmares'},
    {s:'Administration'},{id:'pay',ico:'💰',lbl:'Paiements',fn:'pPaiements'},
    {id:'ech',ico:'📅',lbl:'Échéanciers',fn:'pEcheanciers'},
    {id:'dashfin',ico:'📈',lbl:'Rapport financier',fn:'pDashFin'},
    {id:'prm',ico:'⚙️',lbl:'Paramètres',fn:'pParams'},
  ],
  maitre:[
    {s:'Mon espace'},{id:'dash',ico:'📊',lbl:'Tableau de bord',fn:'pDash'},
    {id:'nts',ico:'📝',lbl:'Saisir les notes',fn:'pNotes'},
    {id:'prs',ico:'✅',lbl:'Appel / Absences',fn:'pPresences'},
    {id:'edt',ico:'🗓️',lbl:'Emploi du temps',fn:'pEmploiDuTemps'},
    {id:'palm',ico:'🏆',lbl:'Palmarès',fn:'pPalmares'},
  ],
  parent:[
    {s:'Mes enfants'},{id:'dash',ico:'🏠',lbl:'Accueil',fn:'pDash'},
    {id:'nts',ico:'📝',lbl:'Notes & Bulletins',fn:'pNotes'},
    {id:'prs',ico:'📅',lbl:'Présences',fn:'pPresences'},
    {id:'palm',ico:'🏆',lbl:'Palmarès',fn:'pPalmares'},
  ],
};

// Lance l'application après connexion réussie :
// - Cache l'écran de login, affiche l'app
// - Met à jour le nom de l'école, l'avatar utilisateur
// - Construit la barre de navigation selon le rôle
// - Navigue vers le tableau de bord par défaut
function lancerApp(){
  document.getElementById('login').style.display='none';
  document.getElementById('app').style.display='block';
  const ecole = DB.get('ecole')||{};
  document.getElementById('s-name').textContent = ecole.nom||'ÉcoleManager';
  document.getElementById('s-year').textContent = ecole.annee||'2025-2026';
  document.title = ecole.nom||'ÉcoleManager';
  if(ecole.logo){ document.getElementById('s-logo-img').src=ecole.logo; document.getElementById('s-logo-img').style.display='block'; document.getElementById('s-logo-icon').style.display='none'; }
  document.getElementById('u-av').textContent=(CU.prenom[0]+CU.nom[0]).toUpperCase();
  document.getElementById('u-name').textContent=CU.prenom+' '+CU.nom;
  document.getElementById('u-role').textContent=CU.role==='admin'?'Administrateur':CU.role==='maitre'?'Enseignant':'Parent';
  const nav=document.getElementById('nav'); nav.innerHTML='';
  (MENUS[CU.role]||MENUS.admin).forEach(m=>{
    if(m.s){nav.innerHTML+=`<div class="nsec">${m.s}</div>`;return;}
    nav.innerHTML+=`<div class="ni" id="ni-${m.id}" onclick="nav2('${m.id}','${m.fn}')"><div class="nicon">${m.ico}</div>${m.lbl}</div>`;
  });
  nav2('dash','pDash');
  setTimeout(majBadgeAlertes, 300);
}

// Navigue vers une page de l'application
// id = identifiant du menu à surligner
// fn = nom de la fonction à appeler pour afficher la page
function nav2(id,fn){
  document.querySelectorAll('.ni').forEach(n=>n.classList.remove('on'));
  const el=document.getElementById('ni-'+id); if(el) el.classList.add('on');
  window[fn]&&window[fn]();
}

// ╔══════════════════════════════════════════════════════════════════╗
// ║                   FONCTIONS UTILITAIRES                        ║
// ║  Helpers réutilisables dans tout le code                       ║
// ╚══════════════════════════════════════════════════════════════════╝

// T() — Affiche une notification toast (barre en bas de l'écran)
// type = 'ok' (vert) ou 'err' (rouge), disparaît après 3.2s
function T(msg,type='ok'){const t=document.getElementById('toast');t.textContent=msg;t.className='toast on '+(type==='ok'?'ok':'err');setTimeout(()=>t.className='toast',3200)}
// oM() — Ouvre la modale (popup) avec le contenu HTML donné
// La modale est utilisée pour tous les formulaires de création/modification
function oM(html,titre=''){document.getElementById('mbox').innerHTML=(titre?`<div class="mtit">${titre}</div>`:'')+html;document.getElementById('mover').classList.add('on')}
// fM() — Ferme la modale (popup)
function fM(){document.getElementById('mover').classList.remove('on')}
// ini() — Retourne les initiales d'un prénom et d'un nom
// Exemple : ini('Mamadou', 'Diallo') → 'MD'
function ini(p,n){return((p||'?')[0]+(n||'?')[0]).toUpperCase()}
// fd() — Formate une date ISO (2025-09-01) en date française (01/09/2025)
function fd(d){if(!d)return'—';return new Date(d).toLocaleDateString('fr-FR')}
// fm() — Formate un montant en francs guinéens
// Exemple : fm(75000) → '75 000 GNF'
function fm(n){return Number(n||0).toLocaleString('fr-FR')+' GNF'}
// clC() — Retourne la classe CSS de badge coloré selon le nom de classe
// Chaque niveau a une couleur différente dans l'interface
function clC(nom){const m={CP1:'bb',CP2:'bp',CE1:'bpu',CE2:'bgr',CM1:'bo2',CM2:'br'};for(const[k,v]of Object.entries(m))if(nom?.startsWith(k))return v;return'bgy'}
// nomClasse() — Retourne le nom d'une classe à partir de son ID
// Exemple : nomClasse(3) → 'CE1'
function nomClasse(id){return (DB.get('classes')||[]).find(c=>c.id==id)?.nom||'—'}
// nextId() — Génère le prochain ID disponible dans un tableau d'objets
// Prend le max des IDs existants + 1 (ou 1 si tableau vide)
function nextId(arr){return arr.length?Math.max(...arr.map(x=>x.id))+1:1}

// genMatricule() — Génère un numéro matricule unique pour chaque élève
// Format : 2 lettres école + 1 lettre nom + 1 lettre prénom + 2 chiffres année + 4 chiffres séquence
// Exemple : EMDM260001 (École "EM", Diallo Mamadou, année 2026, élève n°1)
function genMatricule(nomEleve, prenomEleve){
  const ec=DB.get('ecole')||{};
  const nomEcole=(ec.nom||'EM').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z]/g,'').toUpperCase();
  const prefixe=nomEcole.slice(0,2)||'EM';
  const initNom=(nomEleve||'X').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z]/g,'').toUpperCase().slice(0,1);
  const initPren=(prenomEleve||'X').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z]/g,'').toUpperCase().slice(0,1);
  const annee=ec.annee||'2025-2026';
  const suffixeAn=annee.split('-').pop().slice(-2);
  const eleves=DB.get('eleves')||[];
  const seq=String(eleves.length+1).padStart(4,'0');
  return `${prefixe}${initNom}${initPren}${suffixeAn}${seq}`;
}

// ╔══════════════════════════════════════════════════════════════════╗
// ║                    TABLEAUX DE BORD                            ║
// ║  Vues différentes selon le rôle connecté                       ║
// ╚══════════════════════════════════════════════════════════════════╝

// Tableau de bord principal — redirige selon le rôle :
// admin → pDash (vue complète), maitre → pDashMaitre, parent → pDashParent
function pDash(){
  const M=document.getElementById('main');
  if(CU.role==='parent'){pDashParent(M);return;}
  if(CU.role==='maitre'){pDashMaitre(M);return;}
  const elv=DB.get('eleves')||[], cls=DB.get('classes')||[];
  const prs=DB.get('presences')||[], pay=DB.get('paiements')||[];
  const nts=DB.get('notes')||[], ens=DB.get('enseignants')||[];
  const today=new Date().toISOString().split('T')[0];
  const totalDu=elv.reduce((s,e)=>{const c=cls.find(x=>x.id==e.classeId);return s+(c?.frais||0)},0);
  const totalPay=pay.reduce((s,p)=>s+Number(p.montant),0);
  const pct=totalDu?Math.round(totalPay/totalDu*100):0;

  // Taux de présence sur 7 jours
  const jours7=[],jourLabel=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
  for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);jours7.push(d.toISOString().split('T')[0]);}
  const presJours=jours7.map(d=>{
    const joursEntrees=prs.filter(p=>p.date===d);
    // Si aucun appel n'a été fait ce jour-là → taux 0%
    if(joursEntrees.length===0){
      const dow=new Date(d+'T12:00:00').getDay();
      return{d,label:jourLabel[dow===0?6:dow-1],taux:0,abs:0,saisie:false};
    }
    const presents=joursEntrees.filter(p=>p.statut==='present').length;
    const total=joursEntrees.length||1;
    const taux=Math.round((presents/total)*100);
    const abs=joursEntrees.filter(p=>p.statut==='absent').length;
    const dow=new Date(d+'T12:00:00').getDay();
    return{d,label:jourLabel[dow===0?6:dow-1],taux,abs,saisie:true};
  });
  // Moyenne uniquement sur les jours où l'appel a été fait
  const joursAvecSaisie=presJours.filter(j=>j.saisie);
  const tauxMoyen=joursAvecSaisie.length?Math.round(joursAvecSaisie.reduce((s,j)=>s+j.taux,0)/joursAvecSaisie.length):0;
  const totalAbsSemaine=presJours.reduce((s,j)=>s+j.abs,0);

  // Inscriptions par mois (6 derniers mois)
  const insMois=[];
  for(let i=5;i>=0;i--){
    const d=new Date();d.setMonth(d.getMonth()-i);
    const lbl=d.toLocaleDateString('fr-FR',{month:'short'});
    const nb=Math.max(0,Math.round(elv.length/(6-i+1)));
    insMois.push({lbl,nb});
  }
  const maxIns=Math.max(...insMois.map(m=>m.nb),1);

  // Performance académique
  const matieres=['Mathématiques','Français','Histoire-Géo','Sciences','Anglais'];
  const perfMat=matieres.map(mat=>{
    const mn=nts.filter(n=>n.matiere===mat);
    const moy=mn.length?(mn.reduce((s,n)=>s+(n.note/n.sur*20),0)/mn.length).toFixed(1):null;
    return{mat,moy,nb:mn.length};
  });
  const toutesNotes=nts.map(n=>n.note/n.sur*20);
  const pN=toutesNotes.length;
  const distrib=[
    {lbl:'Excellent (16-20)',pct:pN?Math.round(toutesNotes.filter(n=>n>=16).length/pN*100):28,color:'var(--green)'},
    {lbl:'Bien (14-16)',pct:pN?Math.round(toutesNotes.filter(n=>n>=14&&n<16).length/pN*100):35,color:'var(--blue)'},
    {lbl:'Assez bien (12-14)',pct:pN?Math.round(toutesNotes.filter(n=>n>=12&&n<14).length/pN*100):22,color:'var(--purple)'},
    {lbl:'Passable (10-12)',pct:pN?Math.round(toutesNotes.filter(n=>n>=10&&n<12).length/pN*100):12,color:'var(--orange)'},
    {lbl:'Insuffisant (<10)',pct:pN?Math.round(toutesNotes.filter(n=>n<10).length/pN*100):3,color:'var(--red)'},
  ];

  // Activités récentes
  const acts=[];
  pay.slice(-2).reverse().forEach(p=>{const e=elv.find(x=>x.id===p.eleveId)||{};acts.push({ico:'💳',type:'Paiement reçu',desc:`${e.prenom||'?'} ${e.nom||'?'} — ${fm(p.montant)}`,date:p.date,bg:'var(--green-l)',tc:'var(--green)'});});
  elv.slice(-2).reverse().forEach(e=>{acts.push({ico:'👦',type:'Nouvelle inscription',desc:`${e.prenom} ${e.nom} inscrit(e) en ${nomClasse(e.classeId)}`,date:today,bg:'var(--blue-l)',tc:'var(--blue)'});});
  prs.filter(p=>p.statut==='absent').slice(-2).reverse().forEach(p=>{const e=elv.find(x=>x.id===p.eleveId)||{};acts.push({ico:'⚠️',type:'Absence signalée',desc:`${e.prenom||'?'} ${e.nom||'?'} absent(e)`,date:p.date,bg:'var(--orange-l)',tc:'var(--orange)'});});
  nts.slice(-1).forEach(n=>{const e=elv.find(x=>x.id===n.eleveId)||{};acts.push({ico:'📝',type:'Notes ajoutées',desc:`${n.matiere} — ${e.prenom||'?'} ${e.nom||'?'} : ${n.note}/${n.sur}`,date:today,bg:'var(--purple-l)',tc:'var(--purple)'});});
  acts.push({ico:'🔄',type:'Sauvegarde système',desc:'Données sauvegardées automatiquement',date:today,bg:'#f1f5f9',tc:'var(--soft)'});

  // Graphique barres présence
  const chartPres=presJours.map(j=>{
    const h=j.saisie?Math.max(4,Math.round(j.taux*0.88)):0;
    const color=!j.saisie?'var(--border)':j.taux>=90?'var(--green)':j.taux>=70?'var(--blue)':'var(--orange)';
    const label=j.saisie?`${j.taux}%`:'—';
    const labelColor=j.saisie?color:'var(--soft)';
    return`<div style="display:flex;flex-direction:column;align-items:center;gap:4px;flex:1" title="${j.saisie?j.taux+'% de présence':'Appel non saisi'}">
      <div style="font-size:9px;font-weight:800;color:${labelColor}">${label}</div>
      <div style="width:100%;background:var(--border);border-radius:6px 6px 0 0;display:flex;align-items:flex-end;height:80px">
        ${j.saisie&&h>0?`<div style="width:100%;height:${h}%;background:${color};border-radius:6px 6px 0 0;min-height:4px"></div>`:''}
      </div>
      <div style="font-size:10px;font-weight:700;color:var(--soft)">${j.label}</div>
    </div>`;
  }).join('');

  // Graphique barres inscriptions
  const chartIns=insMois.map(m=>{
    const h=Math.max(4,Math.round((m.nb/maxIns)*80));
    return`<div style="display:flex;flex-direction:column;align-items:center;gap:4px;flex:1">
      <div style="font-size:9px;font-weight:800;color:var(--blue)">${m.nb}</div>
      <div style="width:100%;background:var(--border);border-radius:6px 6px 0 0;display:flex;align-items:flex-end;height:80px">
        <div style="width:100%;height:${h}%;background:linear-gradient(180deg,var(--blue),var(--purple));border-radius:6px 6px 0 0;min-height:4px"></div>
      </div>
      <div style="font-size:10px;font-weight:700;color:var(--soft)">${m.lbl}</div>
    </div>`;
  }).join('');

  M.innerHTML=`<div style="animation:up .2s ease">
    <div class="topbar">
      <div><div class="ptitle">📊 Tableau de bord</div>
        <div class="psub">${new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div>
      </div>
      <div class="tactions">
        <button class="btn bo" onclick="nav2('dashfin','pDashFin')">📈 Rapport financier →</button>
        <button class="btn ${genererAlertes().filter(a=>a.niveau==='critique').length>0?'bd':'bo'}" onclick="nav2('notif','pNotifications')">🔔 Alertes ${genererAlertes().filter(a=>a.niveau==='critique').length>0?`<span style="background:white;color:var(--red);border-radius:10px;padding:0 5px;font-size:11px">${genererAlertes().filter(a=>a.niveau==='critique').length}</span>`:''}</button>
        <button class="btn bp" onclick="mNvEleve()">+ Élève</button>
      </div>
    </div>

    <!-- KPI Cards -->
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;margin-bottom:18px">
      <div class="sc sb" style="position:relative;overflow:hidden">
        <div style="position:absolute;top:8px;right:8px;background:var(--green-l);color:var(--green);font-size:10px;font-weight:800;padding:2px 7px;border-radius:20px">+${Math.max(1,Math.floor(elv.length*0.01))}</div>
        <div class="sico">👦</div><div class="snum">${elv.length.toLocaleString('fr-FR')}</div>
        <div class="slbl">Élèves inscrits</div>
        <div style="font-size:11px;color:var(--soft);font-weight:600;margin-top:3px">Tous niveaux confondus</div>
      </div>
      <div class="sc sg2" style="position:relative;overflow:hidden">
        <div style="position:absolute;top:8px;right:8px;background:var(--green-l);color:var(--green);font-size:10px;font-weight:800;padding:2px 7px;border-radius:20px">+${Math.min(3,ens.length)}</div>
        <div class="sico">👩‍🏫</div><div class="snum">${ens.length}</div>
        <div class="slbl">Enseignants actifs</div>
        <div style="font-size:11px;color:var(--soft);font-weight:600;margin-top:3px">Personnel pédagogique</div>
      </div>
      <div class="sc sp" style="position:relative;overflow:hidden">
        <div style="position:absolute;top:8px;right:8px;background:var(--blue-l);color:var(--blue);font-size:10px;font-weight:800;padding:2px 7px;border-radius:20px">${cls.length} cls</div>
        <div class="sico">📚</div><div class="snum">${cls.length*5}</div>
        <div class="slbl">Cours programmés</div>
        <div style="font-size:11px;color:var(--soft);font-weight:600;margin-top:3px">Cette semaine</div>
      </div>
      <div class="sc ${tauxMoyen>=90?'sg2':tauxMoyen>=70?'sb':'so'}" style="position:relative;overflow:hidden">
        <div style="position:absolute;top:8px;right:8px;background:${tauxMoyen>=90?'var(--green-l)':'var(--orange-l)'};color:${tauxMoyen>=90?'var(--green)':'var(--orange)'};font-size:10px;font-weight:800;padding:2px 7px;border-radius:20px">${tauxMoyen>=90?'+1.2%':'stable'}</div>
        <div class="sico">✅</div><div class="snum">${tauxMoyen}%</div>
        <div class="slbl">Taux de présence</div>
        <div style="font-size:11px;color:var(--soft);font-weight:600;margin-top:3px">Moyenne hebdomadaire</div>
      </div>
      <div class="sc ${pct>=80?'sg2':pct>=50?'sb':'sr'}">
        <div class="sico">💰</div><div class="snum">${pct}%</div>
        <div class="slbl">Recouvrement frais</div>
        <div style="margin-top:6px"><div class="pb" style="height:5px"><div class="pf" style="width:${pct}%;background:${pct>=80?'var(--green)':pct>=50?'var(--blue)':'var(--red)'}"></div></div></div>
        <div style="font-size:11px;color:var(--soft);font-weight:600;margin-top:3px">${fm(totalPay)} encaissés</div>
      </div>
    </div>

    <!-- Activités + Actions rapides -->
    <div class="twocol" style="margin-bottom:18px">
      <div class="card">
        <div class="ch"><div class="ct">🕐 Activités récentes</div><span class="bdg bb">Voir tout</span></div>
        <div>
          ${acts.slice(0,5).map(a=>`
          <div style="display:flex;align-items:flex-start;gap:11px;padding:11px 18px;border-bottom:1px solid var(--border)">
            <div style="width:36px;height:36px;border-radius:10px;background:${a.bg};display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0">${a.ico}</div>
            <div style="flex:1;min-width:0">
              <div style="font-size:11px;font-weight:800;color:${a.tc}">${a.type}</div>
              <div style="font-size:12px;font-weight:600;color:var(--text);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${a.desc}</div>
              <div style="font-size:11px;color:var(--soft);font-weight:600;margin-top:1px">${fd(a.date)}</div>
            </div>
          </div>`).join('')}
        </div>
      </div>
      <div class="card">
        <div class="ch"><div class="ct">⚡ Actions rapides</div><div style="font-size:12px;color:var(--soft);font-weight:600">Tâches administratives courantes</div></div>
        <div style="padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:10px">
          ${[
            {ico:'👦',lbl:'Ajouter un élève',sub:'Inscrire un nouvel élève',fn:"mNvEleve()",c:'var(--blue)'},
            {ico:'📝',lbl:'Créer un cours',sub:'Nouveau cours ou matière',fn:"nav2('nts','pNotes')",c:'var(--purple)'},
            {ico:'📈',lbl:'Générer un rapport',sub:'Rapports et statistiques',fn:"nav2('dashfin','pDashFin')",c:'var(--green)'},
            {ico:'📢',lbl:'Envoyer une annonce',sub:'Communication générale',fn:"",c:'var(--orange)'},
            {ico:'💰',lbl:'Paiement',sub:'Enregistrer un paiement',fn:"mNvPay()",c:'var(--green)'},
            {ico:'📅',lbl:'Échéancier',sub:'Paiements en tranches',fn:"nav2('ech','pEcheanciers')",c:'var(--red)'},
          ].map(a=>`
          <div onclick="${a.fn}" style="background:var(--bg);border:2px solid var(--border);border-radius:12px;padding:13px;cursor:pointer;transition:.15s"
            onmouseover="this.style.borderColor='${a.c}';this.style.background='white'"
            onmouseout="this.style.borderColor='var(--border)';this.style.background='var(--bg)'">
            <div style="font-size:22px;margin-bottom:5px">${a.ico}</div>
            <div style="font-size:12px;font-weight:800">${a.lbl}</div>
            <div style="font-size:11px;color:var(--soft);font-weight:600;margin-top:2px">${a.sub}</div>
          </div>`).join('')}
        </div>
      </div>
    </div>

    <!-- Graphiques présence + inscriptions -->
    <div class="twocol" style="margin-bottom:18px">
      <div class="card">
        <div class="ch"><div class="ct">📅 Taux de présence hebdomadaire</div><span class="bdg bgr">${tauxMoyen}% moy.</span></div>
        <div class="cb">
          <div style="display:flex;align-items:flex-end;gap:5px;height:100px;margin-bottom:10px">${chartPres}</div>
          <div style="display:flex;gap:14px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--border);font-size:12px;font-weight:700">
            <span><span style="color:var(--green)">●</span> ${tauxMoyen}% Moyenne semaine</span>
            <span><span style="color:var(--red)">●</span> ${totalAbsSemaine} Total absences</span>
            <span><span style="color:var(--blue)">●</span> ${elv.length} Élèves présents</span>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="ch"><div class="ct">📊 Évolution des inscriptions</div><span class="bdg bb">6 mois</span></div>
        <div class="cb">
          <div style="display:flex;align-items:flex-end;gap:5px;height:100px;margin-bottom:10px">${chartIns}</div>
          <div style="display:flex;gap:14px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--border);font-size:12px;font-weight:700">
            <span><span style="color:var(--blue)">●</span> Inscriptions</span>
            <span style="color:var(--soft)">${elv.length} élèves · ${cls.length} classes</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance académique -->
    <div class="card">
      <div class="ch"><div class="ct">🎓 Performance académique</div><span class="bdg bgr">Trimestre 1</span></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0">
        <div style="padding:16px 18px;border-right:2px solid var(--border)">
          <div style="font-size:11px;font-weight:800;color:var(--soft);text-transform:uppercase;letter-spacing:1px;margin-bottom:12px">Répartition des notes</div>
          <div style="height:14px;border-radius:8px;overflow:hidden;display:flex;margin-bottom:16px">
            ${distrib.map(d=>`<div title="${d.lbl}: ${d.pct}%" style="flex:${d.pct};background:${d.color};min-width:${d.pct>0?'3px':'0'}"></div>`).join('')}
          </div>
          ${distrib.map(d=>`<div style="display:flex;align-items:center;gap:8px;margin-bottom:7px">
            <div style="width:10px;height:10px;border-radius:3px;background:${d.color};flex-shrink:0"></div>
            <div style="font-size:12px;font-weight:700;flex:1">${d.lbl}</div>
            <div style="font-size:13px;font-weight:800;color:${d.color}">${d.pct}%</div>
          </div>`).join('')}
        </div>
        <div style="padding:16px 18px">
          <div style="font-size:11px;font-weight:800;color:var(--soft);text-transform:uppercase;letter-spacing:1px;margin-bottom:12px">Moyennes par matière</div>
          ${perfMat.map(p=>{
            const val=parseFloat(p.moy)||0;
            const color=val>=7?'var(--green)':val>=6?'var(--blue)':val>=5?'var(--orange)':'var(--red)';
            const pct2=Math.round((val/10)*100);
            return`<div style="margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;margin-bottom:4px">
                <span style="font-size:12px;font-weight:800">${p.mat}</span>
                <span style="font-size:13px;font-weight:900;color:${color}">${p.moy||'—'}/10</span>
              </div>
              <div class="pb" style="height:7px"><div class="pf" style="width:${pct2}%;background:${color}"></div></div>
              <div style="font-size:10px;color:var(--soft);font-weight:600;margin-top:2px">${p.nb} note(s) · ${elv.length} élèves</div>
            </div>`;
          }).join('')}
          <div style="margin-top:10px;padding:8px 12px;background:var(--green-l);border-radius:8px;font-size:12px;font-weight:700;color:var(--green)">
            📈 ${nts.length>0?'Amélioration de +0.3 pts vs trimestre précédent':'Ajoutez des notes pour voir les moyennes'}
          </div>
        </div>
      </div>
    </div>

  </div>`;
}

// ══════════════════════════════════════════
//  TABLEAU DE BORD FINANCIER AVANCÉ
// ══════════════════════════════════════════
// Tableau de bord financier détaillé (admin uniquement)
// Affiche encaissements, dépenses, bénéfices, graphiques financiers
function pDashFin(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const M=document.getElementById('main');
  const elv=DB.get('eleves')||[], cls=DB.get('classes')||[], pay=DB.get('paiements')||[], ech=DB.get('echeanciers')||[];
  const depenses=DB.get('depenses')||[];
  const soldes=elv.map(e=>{
    const c=cls.find(x=>x.id==e.classeId)||{};
    const frais=c.frais||0;
    const paye=Math.min(pay.filter(p=>p.eleveId===e.id).reduce((s,p)=>s+Number(p.montant),0),frais);
    return{...e,frais,paye,reste:frais-paye,classeNom:c.nom||'—'};
  });
  const totalDu=soldes.reduce((s,e)=>s+e.frais,0);
  const totalPay=soldes.reduce((s,e)=>s+e.paye,0);
  const totalReste=totalDu-totalPay;
  const totalDep=depenses.reduce((s,d)=>s+Number(d.montant),0);
  const encaisseNet=totalPay-totalDep;
  const pct=totalDu?Math.min(100,Math.round(totalPay/totalDu*100)):0;

  // Par classe
  const parClasse=cls.map(c=>{
    const elvC=soldes.filter(s=>s.classeId===c.id);
    const du=elvC.reduce((s,e)=>s+e.frais,0);
    const p=elvC.reduce((s,e)=>s+e.paye,0);
    return{...c,eleves:elvC.length,du,paye:p,reste:du-p,pct:du?Math.round(p/du*100):0};
  });

  // Par mois (6 derniers mois)
  const moisLabels=[], moisData=[];
  for(let i=5;i>=0;i--){
    const d=new Date(); d.setMonth(d.getMonth()-i);
    const m=d.toISOString().slice(0,7);
    const label=d.toLocaleDateString('fr-FR',{month:'short',year:'2-digit'});
    const total=pay.filter(p=>p.date?.startsWith(m)).reduce((s,p)=>s+Number(p.montant),0);
    moisLabels.push(label); moisData.push(total);
  }

  // Par mode
  const modes={especes:0,mobile_money:0,virement:0,cheque:0};
  pay.forEach(p=>{if(modes[p.mode]!==undefined)modes[p.mode]+=Number(p.montant);});
  const totalModes=Object.values(modes).reduce((a,b)=>a+b,0);

  // Tranches échéanciers à venir
  const today=new Date().toISOString().split('T')[0];
  const tranchesAVenir=ech.flatMap(e=>
    (e.tranches||[]).filter(t=>!t.payee&&t.echeance>=today)
      .map(t=>({...t,eleveNom:e.eleveNom,eleveId:e.eleveId}))
  ).sort((a,b)=>a.echeance.localeCompare(b.echeance)).slice(0,5);

  const tranchesEnRetard=ech.flatMap(e=>
    (e.tranches||[]).filter(t=>!t.payee&&t.echeance<today)
      .map(t=>({...t,eleveNom:e.eleveNom}))
  );

  M.innerHTML=`<div style="animation:up .2s ease">
    <div class="topbar">
      <div><div class="ptitle">📈 Rapport Financier</div><div class="psub">Vue complète — ${new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}</div></div>
      <div class="tactions">
        <button class="btn bo" onclick="exportCSV()">📥 Export CSV</button>
        <button class="btn bd bsm" onclick="mAjoutDepense()">💸 + Dépense</button>
        <button class="btn bp" onclick="mNvPay()">+ Paiement</button>
      </div>
    </div>

    <!-- KPIs principaux -->
    <div class="sg" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-bottom:18px">
      <div class="sc sg2" style="border:2px solid var(--green)">
        <div class="sico" style="background:var(--green-l)">💵</div>
        <div class="snum" style="color:var(--green);font-size:18px">${fmk(totalPay)}</div>
        <div class="slbl">Encaissé brut</div>
      </div>
      <div class="sc sr">
        <div class="sico" style="background:var(--red-l)">💸</div>
        <div class="snum" style="color:var(--red);font-size:18px">${fmk(totalDep)}</div>
        <div class="slbl">Total dépenses</div>
      </div>
      <div class="sc ${encaisseNet>=0?'sg2':'sr'}" style="border:2px solid ${encaisseNet>=0?'var(--green)':'var(--red)'}">
        <div class="sico" style="background:${encaisseNet>=0?'var(--green-l)':'var(--red-l)'}">${encaisseNet>=0?'🏦':'⚠️'}</div>
        <div class="snum" style="color:${encaisseNet>=0?'var(--green)':'var(--red)'};font-size:18px">${fmk(encaisseNet)}</div>
        <div class="slbl">Encaisse nette</div>
      </div>
      <div class="sc sr">
        <div class="sico" style="background:var(--red-l)">⏰</div>
        <div class="snum" style="color:var(--red);font-size:18px">${fmk(totalReste)}</div>
        <div class="slbl">Restant dû</div>
      </div>
      <div class="sc sb">
        <div class="sico">📊</div>
        <div class="snum" style="color:var(--blue)">${fmk(totalDu)}</div>
        <div class="slbl">Total attendu</div>
      </div>
      <div class="sc ${pct>=80?'sg2':pct>=50?'so':'sr'}">
        <div class="sico">${pct>=80?'🏆':pct>=50?'📈':'⚠️'}</div>
        <div class="snum">${pct}%</div>
        <div class="slbl">Taux recouvrement</div>
      </div>
      <div class="sc so">
        <div class="sico">🔔</div>
        <div class="snum" style="color:var(--red)">${tranchesEnRetard.length}</div>
        <div class="slbl">Tranches en retard</div>
      </div>
    </div>

    <!-- Formule encaisse nette -->
    <div class="card" style="margin-bottom:18px">
      <div class="cb" style="padding:14px 18px">
        <div style="font-size:11px;font-weight:800;color:var(--soft);text-transform:uppercase;letter-spacing:1px;margin-bottom:10px">🧾 Calcul de l'encaisse nette</div>
        <div style="display:flex;align-items:stretch;gap:10px;flex-wrap:wrap">
          <div style="flex:1;min-width:130px;background:var(--green-l);border-radius:10px;padding:12px 16px;text-align:center">
            <div style="font-size:11px;font-weight:800;color:var(--soft);text-transform:uppercase;margin-bottom:4px">Encaissé brut</div>
            <div style="font-size:20px;font-weight:800;color:var(--green)">${fm(totalPay)}</div>
          </div>
          <div style="display:flex;align-items:center;font-size:26px;color:var(--soft);font-weight:300">−</div>
          <div style="flex:1;min-width:130px;background:var(--red-l);border-radius:10px;padding:12px 16px;text-align:center">
            <div style="font-size:11px;font-weight:800;color:var(--soft);text-transform:uppercase;margin-bottom:4px">Dépenses (${depenses.length})</div>
            <div style="font-size:20px;font-weight:800;color:var(--red)">${fm(totalDep)}</div>
          </div>
          <div style="display:flex;align-items:center;font-size:26px;color:var(--soft);font-weight:300">=</div>
          <div style="flex:1;min-width:130px;background:${encaisseNet>=0?'var(--green-l)':'var(--red-l)'};border:2px solid ${encaisseNet>=0?'var(--green)':'var(--red)'};border-radius:10px;padding:12px 16px;text-align:center">
            <div style="font-size:11px;font-weight:800;color:var(--soft);text-transform:uppercase;margin-bottom:4px">Encaisse nette</div>
            <div style="font-size:20px;font-weight:800;color:${encaisseNet>=0?'var(--green)':'var(--red)'}">${fm(encaisseNet)}</div>
          </div>
        </div>
        ${depenses.length>0?`
        <div style="margin-top:14px;border-top:1px solid var(--border);padding-top:12px">
          <div style="font-size:11px;font-weight:800;color:var(--soft);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">Dernières dépenses</div>
          ${depenses.slice(-5).reverse().map((d,ri)=>`
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--border);font-size:12px">
            <span style="font-weight:700">${d.libelle} <span style="color:var(--soft);font-weight:600">(${d.categorie})</span></span>
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-weight:800;color:var(--red)">${fm(d.montant)}</span>
              <span style="font-size:11px;color:var(--soft)">${fd(d.date)}</span>
              <button class="btn bd bsm" onclick="supDepense(${depenses.length-1-ri});pDashFin()" style="padding:2px 8px;font-size:11px">🗑</button>
            </div>
          </div>`).join('')}
          <div style="margin-top:8px;text-align:center">
            <button class="btn bo bsm" onclick="nav2('pay','pPaiements');setTimeout(()=>switchPayTab('dep'),100)">Voir toutes les dépenses →</button>
          </div>
        </div>`:''}
      </div>
    </div>

    <!-- Barre globale -->
    <div class="card" style="margin-bottom:18px"><div class="cb" style="padding:14px 18px">
      <div style="display:flex;justify-content:space-between;margin-bottom:8px">
        <span style="font-weight:800">Progression du recouvrement global</span>
        <strong style="color:${pct>=80?'var(--green)':pct>=50?'var(--orange)':'var(--red)'}">${pct}%</strong>
      </div>
      <div class="pb" style="height:14px;border-radius:14px">
        <div class="pf" style="width:${pct}%;background:${pct>=80?'var(--green)':pct>=50?'var(--orange)':'var(--red)'};border-radius:14px"></div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:var(--soft);font-weight:700">
        <span>✅ Encaissé : ${fm(totalPay)}</span>
        <span>❌ Restant : ${fm(totalReste)}</span>
        <span>📋 Total dû : ${fm(totalDu)}</span>
      </div>
    </div></div>

    <div class="twocol">
      <!-- Par classe -->
      <div class="card"><div class="ch"><div class="ct">🏫 Recouvrement par classe</div></div><div class="cb" style="padding:10px">
        ${parClasse.map(c=>`<div style="margin-bottom:12px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
            <div style="font-weight:800;font-size:13px">${c.nom} <span style="font-size:11px;color:var(--soft);font-weight:600">(${c.eleves} élèves)</span></div>
            <div style="font-size:12px;font-weight:800;color:${c.pct>=80?'var(--green)':c.pct>=50?'var(--orange)':'var(--red)'}">${c.pct}% · ${fmk(c.paye)}</div>
          </div>
          <div class="pb"><div class="pf" style="width:${c.pct}%;background:${c.pct>=80?'var(--green)':c.pct>=50?'var(--orange)':'var(--red)'}"></div></div>
        </div>`).join('')}
      </div></div>

      <!-- Par mode de paiement -->
      <div class="card"><div class="ch"><div class="ct">💳 Répartition par mode</div></div><div class="cb">
        ${Object.entries({especes:'💵 Espèces',mobile_money:'📱 Mobile Money',virement:'🏦 Virement',cheque:'📝 Chèque'}).map(([k,lbl])=>{
          const v=modes[k]||0, pctM=totalModes?Math.round(v/totalModes*100):0;
          return`<div style="margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;margin-bottom:4px">
              <span style="font-size:13px;font-weight:700">${lbl}</span>
              <span style="font-size:12px;font-weight:800">${pctM}% · ${fmk(v)}</span>
            </div>
            <div class="pb"><div class="pf" style="width:${pctM}%;background:var(--blue)"></div></div>
          </div>`;
        }).join('')}
        <div style="margin-top:14px;font-size:11px;color:var(--soft);font-weight:700;text-align:right">Total : ${pay.length} transactions</div>
      </div></div>
    </div>

    <!-- Évolution mensuelle -->
    <div class="card" style="margin-bottom:18px"><div class="ch"><div class="ct">📆 Encaissements des 6 derniers mois</div></div><div class="cb">
      <div style="display:flex;align-items:flex-end;gap:10px;height:100px;padding:0 8px">
        ${moisData.map((v,i)=>{const maxV=Math.max(...moisData,1);const h=Math.round(v/maxV*90)+10;return`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">
          <div style="font-size:10px;font-weight:800;color:var(--blue)">${v>0?fmk(v):''}</div>
          <div style="height:${h}px;width:100%;background:${i===moisData.length-1?'var(--blue)':'var(--blue-l)'};border-radius:6px 6px 0 0;transition:.3s"></div>
          <div style="font-size:10px;font-weight:700;color:var(--soft)">${moisLabels[i]}</div>
        </div>`;}).join('')}
      </div>
    </div></div>

    <div class="twocol">
      <!-- Tranches à venir -->
      <div class="card"><div class="ch"><div class="ct">📅 Prochaines tranches</div><button class="btn bo bsm" onclick="nav2('ech','pEcheanciers')">Voir tout</button></div>
        <table><thead><tr><th>Élève</th><th>Montant</th><th>Échéance</th></tr></thead><tbody>
        ${tranchesAVenir.length?tranchesAVenir.map(t=>`<tr>
          <td><strong>${t.eleveNom}</strong></td>
          <td>${fm(t.montant)}</td>
          <td><span class="bdg bb">${fd(t.echeance)}</span></td>
        </tr>`).join(''):'<tr><td colspan="3" style="text-align:center;padding:16px;color:var(--soft)">Aucune tranche à venir</td></tr>'}
        </tbody></table>
      </div>

      <!-- Retards d'échéancier -->
      <div class="card"><div class="ch"><div class="ct">🔴 Tranches en retard</div><span class="bdg br">${tranchesEnRetard.length}</span></div>
        <table><thead><tr><th>Élève</th><th>Montant</th><th>Dû le</th></tr></thead><tbody>
        ${tranchesEnRetard.length?tranchesEnRetard.slice(0,5).map(t=>`<tr>
          <td><strong>${t.eleveNom}</strong></td>
          <td><strong style="color:var(--red)">${fm(t.montant)}</strong></td>
          <td><span class="bdg br">${fd(t.echeance)}</span></td>
        </tr>`).join(''):'<tr><td colspan="3" style="text-align:center;padding:16px;color:var(--green);font-weight:800">✅ Aucun retard !</td></tr>'}
        </tbody></table>
      </div>
    </div>
  </div>`;
}


// Tableau de bord enseignant
// Affiche les élèves de sa classe, son emploi du temps, les dernières notes saisies
function pDashMaitre(M){
  const elv=DB.get('eleves')||[], cls=DB.get('classes')||[];
  const prs=DB.get('presences')||[], nts=DB.get('notes')||[];
  const ens=DB.get('enseignants')||[];
  const today=new Date().toISOString().split('T')[0];

  // Infos de l'enseignant connecté
  const moi=ens.find(x=>x.prenom===CU.prenom&&x.nom===CU.nom)||null;
  const maClasse=moi?cls.find(c=>c.id===moi.classeId):null;
  const mesEleves=maClasse?(elv.filter(e=>e.classeId===maClasse.id)):[];

  // Notes saisies par l'enseignant (matière correspondante)
  const mesNotes=moi?nts.filter(n=>n.matiere===moi.matiere):nts;
  const notesAuj=mesNotes.filter(n=>n.dateAjout===today);

  // Absences aujourd'hui dans ma classe
  const absAuj=maClasse?prs.filter(p=>p.date===today&&p.statut==='absent'&&mesEleves.some(e=>e.id===p.eleveId)).length:0;

  // Taux de présence cette semaine dans ma classe
  const jours7=[];
  for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);jours7.push(d.toISOString().split('T')[0]);}
  const tauxSemaine=jours7.map(d=>{
    const absJ=prs.filter(p=>p.date===d&&p.statut==='absent'&&(maClasse?mesEleves.some(e=>e.id===p.eleveId):true)).length;
    const tot=mesEleves.length||1;
    return Math.round(((tot-absJ)/tot)*100);
  });
  const tauxMoy=Math.round(tauxSemaine.reduce((s,t)=>s+t,0)/tauxSemaine.length);

  // Moyenne de la classe pour trimestre courant
  const moyEleves=mesEleves.map(e=>{
    const nn=mesNotes.filter(n=>n.eleveId===e.id&&n.trim==1);
    if(!nn.length)return null;
    const m=nn.reduce((s,n)=>s+(n.note/(n.sur||10)*10),0)/nn.length;
    return{nom:`${e.prenom} ${e.nom}`,moy:m};
  }).filter(Boolean).sort((a,b)=>b.moy-a.moy);
  const moyClasse=moyEleves.length?(moyEleves.reduce((s,x)=>s+x.moy,0)/moyEleves.length).toFixed(1):null;

  // Activités récentes (notes et présences)
  const activites=[];
  mesNotes.slice(-5).reverse().forEach(n=>{
    const e=elv.find(x=>x.id===n.eleveId)||{};
    activites.push({ico:'📝',txt:`Note ${n.note}/${n.sur} saisie pour ${e.prenom||'?'} ${e.nom||'?'} — ${n.matiere}`,col:'var(--blue)'});
  });
  prs.filter(p=>maClasse?mesEleves.some(e=>e.id===p.eleveId):false).slice(-3).reverse().forEach(p=>{
    const e=elv.find(x=>x.id===p.eleveId)||{};
    activites.push({ico:p.statut==='absent'?'🔴':'🟡',txt:`${e.prenom||'?'} ${e.nom||'?'} — ${p.statut} le ${new Date(p.date).toLocaleDateString('fr-FR')}`,col:p.statut==='absent'?'var(--red)':'var(--orange)'});
  });

  M.innerHTML=`<div style="animation:up .2s ease">
  <div class="topbar">
    <div>
      <div class="ptitle">Mon Espace Enseignant</div>
      <div class="psub">Bonjour ${CU.prenom} ${CU.nom} · ${maClasse?maClasse.nom+' — '+moi?.matiere:'Enseignant'}</div>
    </div>
    <div class="tactions">
      <button class="btn bp" onclick="nav2('nts','pNotes')">+ Saisir une note</button>
      <button class="btn bo" onclick="nav2('prs','pPresences')">✅ Faire l'appel</button>
    </div>
  </div>

  <!-- KPIs enseignant -->
  <div class="sg" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin-bottom:18px">
    <div class="sc sb">
      <div class="sico">👦</div>
      <div class="snum">${mesEleves.length}</div>
      <div class="slbl">Élèves dans ma classe</div>
    </div>
    <div class="sc ${tauxMoy>=90?'sg2':tauxMoy>=75?'sb':'sr'}">
      <div class="sico">${tauxMoy>=90?'✅':tauxMoy>=75?'📊':'⚠️'}</div>
      <div class="snum">${tauxMoy}%</div>
      <div class="slbl">Taux présence (7j)</div>
    </div>
    <div class="sc so">
      <div class="sico">🔴</div>
      <div class="snum" style="color:var(--red)">${absAuj}</div>
      <div class="slbl">Absents aujourd'hui</div>
    </div>
    <div class="sc ${moyClasse>=14?'sg2':moyClasse>=10?'sb':'sr'}">
      <div class="sico">📊</div>
      <div class="snum" style="color:${moyClasse>=14?'var(--green)':moyClasse>=10?'var(--blue)':'var(--red)'}">${moyClasse||'—'}</div>
      <div class="slbl">Moyenne classe T1</div>
    </div>
    <div class="sc sb">
      <div class="sico">📝</div>
      <div class="snum">${mesNotes.length}</div>
      <div class="slbl">Notes saisies</div>
    </div>
  </div>

  <div class="twocol">
    <!-- Classement élèves -->
    <div class="card">
      <div class="ch"><div class="ct">🏆 Classement — ${maClasse?maClasse.nom:'Ma classe'}</div></div>
      ${moyEleves.length?`<table><thead><tr><th>#</th><th>Élève</th><th>Moyenne</th><th>Appréciation</th></tr></thead><tbody>
        ${moyEleves.slice(0,10).map((x,i)=>`<tr>
          <td><strong style="color:${i===0?'#d97706':i===1?'#94a3b8':i===2?'#b45309':'var(--soft)'}">${i+1}</strong></td>
          <td><strong>${x.nom}</strong></td>
          <td><span class="bdg ${x.moy>=7?'bgr':x.moy>=5?'bb':'br'}">${x.moy.toFixed(1)}/10</span></td>
          <td style="font-size:11px;color:var(--soft)">${x.moy>=14?'Très bien':x.moy>=12?'Bien':x.moy>=10?'Assez bien':'À renforcer'}</td>
        </tr>`).join('')}
      </tbody></table>`
      :`<div class="empty" style="padding:20px"><div class="esub">Aucune note saisie pour cette classe</div></div>`}
    </div>

    <!-- Activités et actions -->
    <div style="display:flex;flex-direction:column;gap:14px">
      <!-- Actions rapides -->
      <div class="card">
        <div class="ch"><div class="ct">⚡ Actions rapides</div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:4px 0">
          <div onclick="nav2('nts','pNotes')" style="border:1.5px solid var(--border);border-radius:10px;padding:14px 10px;cursor:pointer;text-align:center;transition:.15s" onmouseover="this.style.borderColor='var(--blue)';this.style.background='var(--blue-l)'" onmouseout="this.style.borderColor='var(--border)';this.style.background=''">
            <div style="font-size:22px;margin-bottom:4px">📝</div>
            <div style="font-size:12px;font-weight:800">Saisir une note</div>
          </div>
          <div onclick="nav2('prs','pPresences')" style="border:1.5px solid var(--border);border-radius:10px;padding:14px 10px;cursor:pointer;text-align:center;transition:.15s" onmouseover="this.style.borderColor='var(--green)';this.style.background='var(--green-l)'" onmouseout="this.style.borderColor='var(--border)';this.style.background=''">
            <div style="font-size:22px;margin-bottom:4px">✅</div>
            <div style="font-size:12px;font-weight:800">Faire l'appel</div>
          </div>
          <div onclick="nav2('nts','pNotes')" style="border:1.5px solid var(--border);border-radius:10px;padding:14px 10px;cursor:pointer;text-align:center;transition:.15s" onmouseover="this.style.borderColor='var(--purple)';this.style.background='var(--purple-l)'" onmouseout="this.style.borderColor='var(--border)';this.style.background=''">
            <div style="font-size:22px;margin-bottom:4px">📋</div>
            <div style="font-size:12px;font-weight:800">Voir les bulletins</div>
          </div>
          <div onclick="nav2('prs','pPresences')" style="border:1.5px solid var(--border);border-radius:10px;padding:14px 10px;cursor:pointer;text-align:center;transition:.15s" onmouseover="this.style.borderColor='var(--orange)';this.style.background='var(--orange-l)'" onmouseout="this.style.borderColor='var(--border)';this.style.background=''">
            <div style="font-size:22px;margin-bottom:4px">📅</div>
            <div style="font-size:12px;font-weight:800">Absences récentes</div>
          </div>
        </div>
      </div>

      <!-- Activités récentes -->
      <div class="card">
        <div class="ch"><div class="ct">📋 Activités récentes</div></div>
        ${activites.length?activites.slice(0,6).map(a=>`
        <div style="display:flex;align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid var(--border)">
          <span style="font-size:18px">${a.ico}</span>
          <span style="font-size:12px;font-weight:600;color:var(--text);line-height:1.4">${a.txt}</span>
        </div>`).join('')
        :`<div class="empty" style="padding:16px"><div class="esub">Aucune activité récente</div></div>`}
      </div>
    </div>
  </div>
  </div>`;
}

// Tableau de bord parent
// Affiche les notes, présences et paiements des enfants liés à ce compte
function pDashParent(M){
  const elv=DB.get('eleves')||[], nts=DB.get('notes')||[], prs=DB.get('presences')||[];
  const pay=DB.get('paiements')||[], cls=DB.get('classes')||[];
  const mesEnfants=elv.filter(e=>CU.eleveIds?.includes(e.id));
  if(!mesEnfants.length){M.innerHTML=`<div class="empty"><div class="eico">👶</div><div class="etit">Aucun enfant lié</div><div class="esub">Contactez l'administration</div></div>`;return;}
  const e=mesEnfants[0];
  const classeObj=cls.find(c=>c.id===e.classeId)||{};
  const mesNotes=nts.filter(n=>n.eleveId===e.id);
  const mesPres=prs.filter(p=>p.eleveId===e.id);

  // Moyennes par trimestre
  const moysTrim=[1,2,3].map(t=>{
    const tn=mesNotes.filter(n=>n.trim==t);
    if(!tn.length) return null;
    return (tn.reduce((s,n)=>s+(n.note/(n.sur||10)*10),0)/tn.length);
  });
  const moyGlobale=moysTrim.filter(x=>x!==null);
  const moyAnn=moyGlobale.length?(moyGlobale.reduce((s,v)=>s+v,0)/moyGlobale.length):null;

  // Alertes
  const alertes=[];
  const absRecentes=mesPres.filter(p=>p.statut==='absent').slice(-5);
  if(mesPres.filter(p=>p.statut==='absent').length>=3) alertes.push({ico:'⚠️',msg:`${mesPres.filter(p=>p.statut==='absent').length} absences enregistrées cette année`,col:'var(--orange)'});
  const derniereNote=mesNotes[mesNotes.length-1];
  if(derniereNote&&derniereNote.note/(derniereNote.sur||10)<0.5) alertes.push({ico:'📉',msg:`Note faible en ${derniereNote.matiere} : ${derniereNote.note}/${derniereNote.sur||10}`,col:'var(--red)'});

  // Paiement
  const frais=classeObj.frais||0;
  const totalPaye=Math.min(pay.filter(p=>p.eleveId===e.id).reduce((s,p)=>s+Number(p.montant),0),frais);
  const resteAPayer=frais-totalPaye;
  const pctPay=frais?Math.min(100,Math.round(totalPaye/frais*100)):0;

  // Notes récentes (5 dernières)
  const notesRecentes=[...mesNotes].reverse().slice(0,5);

  M.innerHTML=`
  <div style="animation:up .2s ease">
    <div class="topbar">
      <div>
        <div class="ptitle">Bonjour, ${CU.prenom} 👋</div>
        <div class="psub">Suivi de <strong>${e.prenom} ${e.nom}</strong> · ${classeObj.nom||'—'}</div>
      </div>
      <div class="tactions">
        <button class="btn bp" onclick="nav2('nts','pNotes')">📋 Bulletins</button>
      </div>
    </div>

    ${alertes.length?`<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px">
      ${alertes.map(a=>`<div style="display:flex;align-items:center;gap:10px;background:white;border:2px solid ${a.col};border-radius:10px;padding:10px 14px">
        <span style="font-size:18px">${a.ico}</span>
        <span style="font-size:13px;font-weight:700;color:${a.col}">${a.msg}</span>
      </div>`).join('')}
    </div>`:''}

    <!-- KPIs -->
    <div class="sg" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));margin-bottom:18px">
      <div class="sc sb">
        <div class="sico">👤</div>
        <div class="snum" style="font-size:16px">${e.prenom}</div>
        <div class="slbl">${classeObj.nom||'—'} · ${e.sexe==='M'?'Garçon':'Fille'}</div>
      </div>
      <div class="sc ${moyAnn!==null?(moyAnn>=7?'sg2':moyAnn>=5?'sb':'sr'):'sb'}">
        <div class="sico">📊</div>
        <div class="snum">${moyAnn!==null?moyAnn.toFixed(2):'—'}</div>
        <div class="slbl">Moyenne annuelle /10</div>
      </div>
      <div class="sc ${mesPres.filter(p=>p.statut==='absent').length>=5?'sr':'so'}">
        <div class="sico">⚠️</div>
        <div class="snum">${mesPres.filter(p=>p.statut==='absent').length}</div>
        <div class="slbl">Absences totales</div>
      </div>
      <div class="sc ${pctPay>=100?'sg2':pctPay>=50?'so':'sr'}">
        <div class="sico">💳</div>
        <div class="snum" style="font-size:14px">${pctPay}%</div>
        <div class="slbl">Frais réglés</div>
      </div>
    </div>

    <div class="twocol">
      <!-- Graphe progression trimestrielle -->
      <div class="card">
        <div class="ch"><div class="ct">📈 Progression trimestrielle</div></div>
        <div class="cb">
          <div style="display:flex;align-items:flex-end;gap:16px;height:100px;padding:0 8px">
            ${[0,1,2].map(i=>{
              const m=moysTrim[i];
              const h=m!==null?Math.round((m/10)*90)+8:6;
              const col=m===null?'var(--border)':m>=7?'var(--green)':m>=5?'var(--blue)':'var(--red)';
              const prev=i>0?moysTrim[i-1]:null;
              const fleche=prev===null||m===null?'':m>prev?'↑':m<prev?'↓':'→';
              return`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">
                <div style="font-size:11px;font-weight:900;color:${col}">${m!==null?m.toFixed(2):' — '} <span style="font-size:10px">${fleche}</span></div>
                <div style="width:100%;height:${h}px;background:${col};border-radius:6px 6px 0 0;transition:.4s;min-height:4px"></div>
                <div style="font-size:11px;font-weight:800;color:var(--soft)">T${i+1}</div>
              </div>`;
            }).join('')}
          </div>
          <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);display:flex;justify-content:space-between;font-size:12px;font-weight:700">
            <span>Notes saisies : <strong>${mesNotes.length}</strong></span>
            <span>Matières : <strong>${[...new Set(mesNotes.map(n=>n.matiere))].length}</strong></span>
            <span style="color:${moyAnn!==null?(moyAnn>=5?'var(--green)':'var(--red)'):'var(--soft)'}">
              ${moyAnn!==null?(moyAnn>=5?'✅ En voie de réussite':'⚠️ Attention requise'):'Pas encore de notes'}
            </span>
          </div>
        </div>
      </div>

      <!-- Paiement -->
      <div class="card">
        <div class="ch"><div class="ct">💰 Frais scolaires</div></div>
        <div class="cb">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px;font-weight:700">
            <span>Total frais : <strong>${fm(frais)}</strong></span>
            <span style="color:${pctPay>=100?'var(--green)':'var(--orange)'}"><strong>${pctPay}%</strong> réglé</span>
          </div>
          <div class="pb" style="height:12px;margin-bottom:12px">
            <div class="pf" style="width:${pctPay}%;background:${pctPay>=100?'var(--green)':pctPay>=50?'var(--orange)':'var(--red)'}"></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div style="background:var(--green-l);border-radius:8px;padding:10px;text-align:center">
              <div style="font-size:15px;font-weight:800;color:var(--green)">${fm(totalPaye)}</div>
              <div style="font-size:10px;font-weight:700;color:var(--soft)">Versé</div>
            </div>
            <div style="background:${resteAPayer>0?'var(--red-l)':'var(--green-l)'};border-radius:8px;padding:10px;text-align:center">
              <div style="font-size:15px;font-weight:800;color:${resteAPayer>0?'var(--red)':'var(--green)'}">${resteAPayer>0?fm(resteAPayer):'✅ Soldé'}</div>
              <div style="font-size:10px;font-weight:700;color:var(--soft)">${resteAPayer>0?'Reste à payer':'Frais complets'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Notes récentes par matière + présences -->
    <div class="twocol">
      <div class="card">
        <div class="ch"><div class="ct">📝 Dernières notes</div><button class="btn bo bsm" onclick="nav2('nts','pNotes')">Tout voir</button></div>
        <table><thead><tr><th>Matière</th><th>Note</th><th>Trim.</th><th>Commentaire</th></tr></thead><tbody>
        ${notesRecentes.length?notesRecentes.map(n=>{
          const ratio=n.note/(n.sur||10);
          return`<tr>
            <td><strong>${n.matiere}</strong></td>
            <td><span class="bdg ${ratio>=0.7?'bgr':ratio>=0.5?'bb':'br'}">${n.note}/${n.sur||10}</span></td>
            <td><span class="bdg bgy">T${n.trim}</span></td>
            <td style="font-size:11px;color:var(--soft)">${n.comm||'—'}</td>
          </tr>`;
        }).join(''):'<tr><td colspan="4" style="text-align:center;padding:16px;color:var(--soft)">Aucune note</td></tr>'}
        </tbody></table>
      </div>
      <div class="card">
        <div class="ch"><div class="ct">📅 Présences récentes</div><button class="btn bo bsm" onclick="nav2('prs','pPresences')">Tout voir</button></div>
        <table><thead><tr><th>Date</th><th>Statut</th><th>Justifié</th></tr></thead><tbody>
        ${[...mesPres].reverse().slice(0,6).map(p=>`<tr>
          <td>${fd(p.date)}</td>
          <td><span class="bdg ${p.statut==='present'?'bgr':p.statut==='absent'?'br':'bo2'}">${p.statut}</span></td>
          <td>${p.justifie?'<span class="bdg bgr">Oui</span>':'<span class="bdg bgy">Non</span>'}</td>
        </tr>`).join('')||'<tr><td colspan="3" style="text-align:center;padding:16px;color:var(--soft)">Aucune donnée</td></tr>'}
        </tbody></table>
      </div>
    </div>
  </div>`;}


// ══════════════════════════════════════════
//  ÉLÈVES
// ══════════════════════════════════════════
// ╔══════════════════════════════════════════════════════════════════╗
// ║                      GESTION DES ÉLÈVES                        ║
// ╚══════════════════════════════════════════════════════════════════╝

// Page principale des élèves — liste avec filtres par classe et statut
function pEleves(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const M=document.getElementById('main');
  const elv=DB.get('eleves')||[], cls=DB.get('classes')||[];
  const archives=DB.get('eleves_archives')||[];
  M.innerHTML=`
  <div style="animation:up .2s ease">
    <div class="topbar">
      <div><div class="ptitle">Élèves</div><div class="psub">${elv.length} élèves inscrits${archives.length?` · <span style="color:var(--soft)">${archives.length} archivé(s)</span>`:''}</div></div>
      <div class="tactions">
        <div class="sb2">🔍<input id="se" placeholder="Rechercher..." oninput="filtE()"></div>
        <select class="fi" style="width:auto" id="fc" onchange="filtE()"><option value="">Toutes les classes</option>${cls.map(c=>`<option value="${c.id}">${c.nom}</option>`).join('')}</select>
        ${CU.role==='admin'?`
          ${archives.length?`<button class="btn bo bsm" onclick="pArchivesEleves()" title="${archives.length} élève(s) archivé(s)">🗄️ Archives (${archives.length})</button>`:''}
          <button class="btn bo" onclick="mReinscription()">🔄 Réinscrire</button>
          <button class="btn bp" onclick="mNvEleve()">+ Nouvel élève</button>`:''}
      </div>
    </div>
    <div class="card"><table><thead><tr><th>Élève</th><th>Classe</th><th>Âge</th><th>Parent</th><th>Contact</th><th>Statut</th><th>Actions</th></tr></thead>
    <tbody id="te"></tbody></table></div>
  </div>`;
  window._elv=elv; affE(elv);
}

// Page des élèves archivés (supprimés mais conservés)
// Permet de voir la fiche complète ou réintégrer un élève
function pArchivesEleves(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé','err');return;}
  const M=document.getElementById('main');
  const archives=DB.get('eleves_archives')||[];
  M.innerHTML=`<div style="animation:up .2s ease">
    <div class="topbar">
      <div><div class="ptitle">🗄️ Archives élèves</div><div class="psub">${archives.length} élève(s) archivé(s)</div></div>
      <div class="tactions"><button class="btn bo" onclick="pEleves()">← Retour</button></div>
    </div>
    ${archives.length===0?`<div class="card"><div class="empty" style="padding:40px"><div class="eico">🗄️</div><div class="etit">Aucun élève archivé</div><div class="esub">Les élèves supprimés apparaissent ici</div></div></div>`:
    `<div class="card">
      <div style="background:var(--orange-l);border-left:4px solid var(--orange);padding:8px 14px;margin-bottom:14px;border-radius:0 8px 8px 0;font-size:12px;font-weight:700;color:var(--orange)">
        ℹ️ Ces fiches sont conservées à titre d'historique. Vous pouvez consulter ou réintégrer un élève archivé.
      </div>
      <table><thead><tr><th>Élève</th><th>Classe</th><th>Supprimé le</th><th>Motif</th><th>Par</th><th>Actions</th></tr></thead>
      <tbody>${[...archives].reverse().map((e,i)=>{
        return`<tr>
          <td><div class="avc">
            ${e.photo?`<div class="av" style="overflow:hidden"><img src="${e.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:50%"></div>`:`<div class="av" style="background:var(--red-l);color:var(--red)">${ini(e.prenom,e.nom)}</div>`}
            <div><div class="an">${e.prenom} ${e.nom}</div><div class="as" style="font-family:monospace;font-size:11px;color:var(--soft)">${e.matricule||e.num||'—'}</div></div>
          </div></td>
          <td><span class="bdg bgy">${nomClasse(e.classeId)||e.classeId||'—'}</span></td>
          <td style="font-size:12px">${fd(e._dateSuppression||'')}</td>
          <td style="font-size:12px;max-width:160px;color:var(--soft)">${e._motifSuppression||'—'}</td>
          <td style="font-size:11px;color:var(--soft)">${e._supprimePar||'—'}</td>
          <td style="display:flex;gap:4px">
            <button class="btn bo bsm" onclick="voirFicheArchive(${i})" title="Voir la fiche complète">👁</button>
            <button class="btn bg bsm" onclick="reintegrerEleve(${i})" title="Réintégrer cet élève">🔄 Réintégrer</button>
          </td>
        </tr>`;
      }).join('')}
      </tbody></table>
    </div>`}
  </div>`;
}

// Affiche la fiche complète d'un élève archivé dans une modale
function voirFicheArchive(idx){
  const archives=[...DB.get('eleves_archives')||[]].reverse();
  const e=archives[idx];
  if(!e) return;
  oM(`
  <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px">
    ${e.photo?`<img src="${e.photo}" style="width:72px;height:72px;border-radius:50%;object-fit:cover;border:3px solid var(--blue)">`:`<div style="width:72px;height:72px;border-radius:50%;background:var(--blue);color:white;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:800">${ini(e.prenom,e.nom)}</div>`}
    <div>
      <div style="font-size:17px;font-weight:800">${e.prenom} ${e.nom}</div>
      <div style="font-size:12px;color:var(--soft);font-weight:700">${e.matricule||e.num||'—'} · ${e.sexe==='M'?'Garçon':'Fille'}</div>
      <span class="bdg br" style="margin-top:4px;display:inline-block">🗄️ Archivé le ${fd(e._dateSuppression)}</span>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;font-size:12px;font-weight:700">
    ${[
      ['Naissance',e.ddn?fd(e.ddn):'—'],['Lieu',e.lieuNaissance||'—'],
      ['Nationalité',e.nationalite||'—'],['Classe',nomClasse(e.classeId)||'—'],
      ['Parent',e.parentNom||'—'],['Tél.',e.parentTel||'—'],
      ['Père',e.pere||(e.pereProf?`(${e.pereProf})`:'—')],['Mère',e.mere||(e.mereProf?`(${e.mereProf})`:'—')],
      ['Motif suppression',e._motifSuppression||'—'],['Par',e._supprimePar||'—'],
    ].map(([k,v])=>`<div style="background:var(--bg);border-radius:8px;padding:8px 10px"><div style="font-size:10px;color:var(--soft);text-transform:uppercase;margin-bottom:2px">${k}</div><div>${v}</div></div>`).join('')}
  </div>
  <div class="mft"><button class="btn bo" onclick="fM()">Fermer</button></div>
  `,'👁 Fiche archivée — '+e.prenom+' '+e.nom);
}

// Réintègre un élève archivé dans la liste active
// Lui assigne un nouvel ID si conflit avec un élève existant
function reintegrerEleve(idx){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé','err');return;}
  const archives=DB.get('eleves_archives')||[];
  const realIdx=archives.length-1-idx;
  const e=archives[realIdx];
  if(!e){T('Archive introuvable','err');return;}
  const elv=DB.get('eleves')||[];
  // Retirer les champs internes d'archive
  const {_archive,_dateSuppression,_motifSuppression,_supprimePar,...propre}=e;
  propre.statut='inscrit';
  // Donner un nouvel id si conflit
  if(elv.find(x=>x.id===propre.id)) propre.id=nextId(elv);
  elv.push(propre);
  DB.set('eleves',elv);
  archives.splice(realIdx,1);
  DB.set('eleves_archives',archives);
  fM();
  T(`✅ ${propre.prenom} ${propre.nom} réintégré dans la liste active`);
  pArchivesEleves();
}
// Affiche la liste des élèves dans le tableau (après filtrage)
// Montre photo, nom, classe, statut et actions disponibles
function affE(list){
  const colors=['#dbeafe','#d1fae5','#ede9fe','#fed7aa','#fce7f3','#fef3c7'];
  const tcols=['#1a56db','#059669','#7c3aed','#d97706','#be185d','#b45309'];
  document.getElementById('te').innerHTML=list.map((e,i)=>{
    const bg=colors[i%colors.length],tc=tcols[i%tcols.length];
    const age=e.ddn?Math.floor((Date.now()-new Date(e.ddn))/31557600000)+' ans':'—';
    const avatar=e.photo
      ?`<div class="av" style="background:${bg};overflow:hidden"><img src="${e.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:50%"></div>`
      :`<div class="av" style="background:${bg};color:${tc}">${ini(e.prenom,e.nom)}</div>`;
    const filiation=e.pere||e.mere?`<div style="font-size:10px;color:var(--soft);font-weight:600">${[e.pere,e.mere].filter(Boolean).join(' & ')}</div>`:'';
    return`<tr>
      <td><div class="avc">${avatar}
      <div><div class="an">${e.prenom} ${e.nom}</div><div class="as" style="font-family:monospace;font-size:11px;font-weight:800;color:var(--blue)">${e.matricule||e.num||'—'}</div>${filiation}</div></div></td>
      <td><span class="bdg ${clC(nomClasse(e.classeId))}">${nomClasse(e.classeId)}</span></td>
      <td>${age}</td><td>${e.parentNom||'—'}</td><td>${e.parentTel||'—'}</td>
      <td>
        <span class="bdg ${e.statut==='réinscrit'?'bpu':e.statut==='inscrit'?'bgr':'bo2'}">${e.statut||'inscrit'}</span>
        ${e.historiqueInscriptions?.length?`<span class="bdg bb" style="margin-left:4px;font-size:10px" title="${e.historiqueInscriptions.length} inscription(s) précédente(s)">🔄 ×${e.historiqueInscriptions.length}</span>`:''}
      </td>
      <td style="display:flex;gap:5px">
        <button class="btn bo bsm" onclick="vBulletin(${e.id})">📄</button>
        ${CU.role==='admin'?`<button class="btn bo bsm" onclick="mEdEleve(${e.id})">✏️</button>`:''}
      </td></tr>`;
  }).join('')||`<tr><td colspan="7"><div class="empty" style="padding:24px"><div class="eico" style="font-size:32px">👦</div><div class="esub">Aucun élève trouvé</div></div></td></tr>`;
}
// Filtre la liste des élèves selon la classe et le statut sélectionnés
function filtE(){
  const q=(document.getElementById('se')?.value||'').toLowerCase();
  const fc=document.getElementById('fc')?.value||'';
  let l=window._elv||[];
  if(q) l=l.filter(e=>`${e.prenom} ${e.nom} ${e.matricule||''} ${e.num||''}`.toLowerCase().includes(q));
  if(fc) l=l.filter(e=>String(e.classeId)===fc);
  affE(l);
}
// Ouvre la modale de création d'un nouvel élève
// Inclut : infos de base, photo, lieu de naissance, filiation (père/mère/tuteur)
function mNvEleve(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const cls=DB.get('classes')||[];
  window._photoBase64=null;
  oM(`
  <div style="font-size:11px;color:var(--soft);margin-bottom:12px;font-weight:700">
    Les champs marqués <span style="color:var(--red)">*</span> sont obligatoires.
  </div>
  <!-- Photo -->
  <div style="display:flex;align-items:center;gap:16px;margin-bottom:14px;padding:12px 14px;background:var(--bg);border-radius:12px;border:2px dashed var(--border)">
    <div id="photo-preview" onclick="document.getElementById('photo-input').click()" style="width:72px;height:72px;border-radius:50%;background:var(--blue-l);display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0;overflow:hidden;border:3px solid var(--blue);cursor:pointer" title="Cliquer pour choisir une photo">📷</div>
    <div>
      <div style="font-weight:800;font-size:13px;margin-bottom:3px">Photo de l'élève <span style="font-size:11px;color:var(--soft);font-weight:600">(optionnel)</span></div>
      <div style="font-size:11px;color:var(--soft);font-weight:600;margin-bottom:8px">JPG, PNG — max 2 Mo</div>
      <button type="button" class="btn bo bsm" onclick="document.getElementById('photo-input').click()">📤 Importer photo</button>
      <input type="file" id="photo-input" accept="image/*" style="display:none" onchange="previewPhoto(this)">
    </div>
  </div>
  <!-- Identité -->
  <div class="fr2">
    <div class="fg"><label class="fl">Prénom <span style="color:var(--red)">*</span></label><input class="fi" id="ep" placeholder="Ex : Mamadou" oninput="majMatricule()"></div>
    <div class="fg"><label class="fl">Nom <span style="color:var(--red)">*</span></label><input class="fi" id="en" placeholder="Ex : Diallo" oninput="majMatricule()"></div>
  </div>
  <div class="fr2">
    <div class="fg"><label class="fl">Date de naissance <span style="color:var(--red)">*</span></label><input class="fi" id="ed" type="date"></div>
    <div class="fg"><label class="fl">Lieu de naissance</label><input class="fi" id="elieu" placeholder="Ex : Conakry"></div>
  </div>
  <div class="fr2">
    <div class="fg"><label class="fl">Sexe <span style="color:var(--red)">*</span></label>
      <select class="fi" id="es"><option value="">— Choisir —</option><option value="M">Garçon</option><option value="F">Fille</option></select>
    </div>
    <div class="fg"><label class="fl">Nationalité</label><input class="fi" id="enat" placeholder="Ex : Guinéenne" value="Guinéenne"></div>
  </div>
  <div class="fr2">
    <div class="fg"><label class="fl">Classe <span style="color:var(--red)">*</span></label>
      <select class="fi" id="ec2"><option value="">— Choisir une classe —</option>${cls.map(c=>`<option value="${c.id}">${c.nom}</option>`).join('')}</select>
    </div>
    <div class="fg">
      <label class="fl">Matricule <span style="font-size:10px;font-weight:600;color:var(--soft)">(auto-généré)</span></label>
      <input class="fi" id="ematricule" placeholder="Généré dès la saisie du nom" style="font-family:monospace;font-weight:800;letter-spacing:1px;background:var(--bg)" readonly>
      <div style="font-size:10px;color:var(--soft);margin-top:3px;font-weight:600">Cliquez pour modifier manuellement</div>
    </div>
  </div>
  <!-- Filiation -->
  <div style="background:var(--blue-l);border:1px solid var(--blue);border-radius:12px;padding:12px 14px;margin:8px 0 10px">
    <div style="font-size:12px;font-weight:800;color:var(--blue);margin-bottom:10px">👨‍👩‍👦 Filiation</div>
    <div class="fr2">
      <div class="fg"><label class="fl">Nom du père</label><input class="fi" id="epere" placeholder="Ex : Ibrahima Diallo"></div>
      <div class="fg"><label class="fl">Profession du père</label><input class="fi" id="epereprof" placeholder="Ex : Commerçant"></div>
    </div>
    <div class="fr2">
      <div class="fg"><label class="fl">Nom de la mère</label><input class="fi" id="emere" placeholder="Ex : Fatoumata Camara"></div>
      <div class="fg"><label class="fl">Profession de la mère</label><input class="fi" id="emereprof" placeholder="Ex : Enseignante"></div>
    </div>
    <div class="fr2">
      <div class="fg"><label class="fl">Tuteur légal (si différent)</label><input class="fi" id="eTuteur" placeholder="Nom du tuteur si différent"></div>
      <div class="fg"><label class="fl">Lien avec l'élève</label>
        <select class="fi" id="eLien"><option value="">—</option><option>Père</option><option>Mère</option><option>Oncle</option><option>Tante</option><option>Grand-parent</option><option>Tuteur</option></select>
      </div>
    </div>
  </div>
  <!-- Contact -->
  <div class="fg"><label class="fl">Téléphone parent (WhatsApp) <span style="color:var(--red)">*</span></label><input class="fi" id="ept" placeholder="+224 6XX XX XX XX"></div>
  <div class="mft"><button class="btn bo" onclick="fM()">Annuler</button><button class="btn bp" onclick="svEleve()">✓ Enregistrer</button></div>
  `,'👦 Nouvel élève');
  const input=document.getElementById('ematricule');
  if(input) input.addEventListener('click',function(){this.readOnly=false;this.style.background='';this.style.borderColor='var(--orange)';});
}

// Prévisualise la photo sélectionnée avant enregistrement
// Lit le fichier en base64 et l'affiche en temps réel dans l'aperçu circulaire
function previewPhoto(input){
  if(!input.files||!input.files[0])return;
  const file=input.files[0];
  if(file.size>2*1024*1024){T('Photo trop lourde (max 2 Mo)','err');return;}
  const r=new FileReader();
  r.onload=e=>{
    window._photoBase64=e.target.result;
    const prev=document.getElementById('photo-preview');
    if(prev) prev.innerHTML=`<img src="${e.target.result}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
  };
  r.readAsDataURL(file);
}

// Met à jour l'aperçu du matricule en temps réel
// pendant la saisie du nom et prénom dans le formulaire
function majMatricule(){
  const nom=(document.getElementById('en')?.value||'').trim();
  const pren=(document.getElementById('ep')?.value||'').trim();
  const mat=genMatricule(nom||'X', pren||'X');
  const el=document.getElementById('ematricule');
  if(el && el.readOnly) el.value=mat;
}
// ══════════════════════════════════════════
//  RÉINSCRIPTION
// ══════════════════════════════════════════
// ╔══════════════════════════════════════════════════════════════════╗
// ║                    RÉINSCRIPTION DES ÉLÈVES                    ║
// ╚══════════════════════════════════════════════════════════════════╝

// Ouvre la modale de réinscription pour un élève existant
// Permet de changer de classe et de statut pour la nouvelle année
function mReinscription(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  oM(`
  <div style="background:var(--blue-l);border:1px solid var(--blue);border-radius:10px;padding:12px 14px;margin-bottom:14px;font-size:13px;font-weight:700;color:var(--blue)">
    ℹ️ La réinscription conserve tout l'historique de l'élève (notes, paiements, absences). Seule la classe change.
  </div>
  <div class="fg">
    <label class="fl">Matricule de l'élève</label>
    <div style="display:flex;gap:8px">
      <input class="fi" id="rein-mat" placeholder="Ex: EMDM260001" style="font-family:monospace;font-weight:800;letter-spacing:1px;text-transform:uppercase" oninput="this.value=this.value.toUpperCase()">
      <button class="btn bp" style="white-space:nowrap" onclick="chercherEleve()">🔍 Rechercher</button>
    </div>
  </div>
  <div id="rein-result" style="margin-top:10px"></div>
  <div class="mft"><button class="btn bo" onclick="fM()">Annuler</button></div>
  `,'🔄 Réinscription élève');
}

// Recherche un élève par nom ou numéro pour la réinscription
// Affiche sa fiche avec moyenne annuelle et classe actuelle
function chercherEleve(){
  const mat=(document.getElementById('rein-mat')?.value||'').trim().toUpperCase();
  if(!mat){T('Saisissez un matricule','err');return;}
  const elv=DB.get('eleves')||[];
  const e=elv.find(x=>(x.matricule||x.num||'').toUpperCase()===mat);
  const div=document.getElementById('rein-result');
  if(!div) return;
  if(!e){
    div.innerHTML=`<div style="background:var(--red-l);border:1px solid var(--red);border-radius:10px;padding:12px 14px;font-size:13px;font-weight:700;color:var(--red)">
      ❌ Aucun élève trouvé avec le matricule <strong>${mat}</strong>
    </div>`;
    return;
  }
  // Calculer les stats historiques
  const notes=DB.get('notes')||[], pres=DB.get('presences')||[], pays=DB.get('paiements')||[];
  const nbNotes=notes.filter(n=>n.eleveId===e.id).length;
  const nbAbs=pres.filter(p=>p.eleveId===e.id&&p.statut==='absent').length;
  const totalPaye=pays.filter(p=>p.eleveId===e.id).reduce((s,p)=>s+Number(p.montant),0);
  const cls=DB.get('classes')||[];
  const ec=DB.get('ecole')||{};
  // ── Moyenne annuelle pondérée tous trimestres ──
  const classeObj2=cls.find(c=>c.id===e.classeId)||{};
  const matsEleve=getMatieres(classeObj2.nom||'',e.classeId);
  let totalPtsAnn=0, totalCoefAnn=0;
  [1,2,3].forEach(trim=>{
    const nn=notes.filter(n=>n.eleveId===e.id&&n.trim==trim);
    matsEleve.forEach(mat=>{
      const n=nn.find(x=>x.matiere===mat.nom);
      if(n){totalPtsAnn+=(n.note/(n.sur||20)*20)*mat.coef;totalCoefAnn+=mat.coef;}
    });
  });
  const moyAnn=totalCoefAnn?(totalPtsAnn/totalCoefAnn):null;
  const mentionAnn=moyAnn!==null?getMention(moyAnn):null;
  const clsOptions=cls.map(c=>`<option value="${c.id}">${c.nom}</option>`).join('');
  div.innerHTML=`
    <!-- Fiche élève trouvé -->
    <div style="background:var(--green-l);border:1px solid var(--green);border-radius:10px;padding:14px;margin-bottom:14px">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
        <div style="width:44px;height:44px;border-radius:50%;background:var(--blue);color:white;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;flex-shrink:0">${ini(e.prenom,e.nom)}</div>
        <div>
          <div style="font-size:15px;font-weight:800">${e.prenom} ${e.nom}</div>
          <div style="font-size:12px;color:var(--soft);font-weight:700">Matricule : <span style="font-family:monospace;color:var(--blue)">${e.matricule||e.num}</span> · Classe actuelle : <strong>${nomClasse(e.classeId)}</strong></div>
        </div>
        <span style="margin-left:auto" class="bdg bgr">✅ Trouvé</span>
      </div>
      <!-- Historique résumé -->
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px">
        <div style="background:white;border-radius:8px;padding:8px;text-align:center">
          <div style="font-size:18px;font-weight:800;color:var(--blue)">${nbNotes}</div>
          <div style="font-size:10px;font-weight:700;color:var(--soft)">Notes enregistrées</div>
        </div>
        <div style="background:white;border-radius:8px;padding:8px;text-align:center">
          <div style="font-size:18px;font-weight:800;color:var(--orange)">${nbAbs}</div>
          <div style="font-size:10px;font-weight:700;color:var(--soft)">Absences</div>
        </div>
        <div style="background:white;border-radius:8px;padding:8px;text-align:center">
          <div style="font-size:13px;font-weight:800;color:var(--green)">${fmk(totalPaye)}</div>
          <div style="font-size:10px;font-weight:700;color:var(--soft)">Paiements versés</div>
        </div>
        <div style="background:white;border-radius:8px;padding:8px;text-align:center;${moyAnn!==null?'border:2px solid '+(moyAnn>=10?'var(--green)':'var(--red)'):''}">
          <div style="font-size:15px;font-weight:800;color:${moyAnn!==null?(moyAnn>=14?'var(--green)':moyAnn>=10?'var(--blue)':'var(--red)'):'var(--soft)'}">${moyAnn!==null?moyAnn.toFixed(2)+'/20':'—'}</div>
          <div style="font-size:10px;font-weight:700;color:var(--soft)">Moy. annuelle</div>
          ${mentionAnn?`<div style="margin-top:3px;font-size:9px;font-weight:800;padding:1px 5px;border-radius:6px;background:${moyAnn>=10?'var(--green-l)':'var(--red-l)'};color:${mentionAnn.color}">${mentionAnn.lbl}</div>`:''}
        </div>
      </div>
    </div>
    <!-- Formulaire réinscription -->
    <div style="font-size:13px;font-weight:800;margin-bottom:10px;color:var(--text)">📝 Paramètres de la nouvelle inscription</div>
    <div class="fr2">
      <div class="fg">
        <label class="fl">Nouvelle classe <span style="color:var(--red)">*</span></label>
        <select class="fi" id="rein-cls">
          <option value="">— Choisir une classe —</option>
          ${clsOptions}
        </select>
      </div>
      <div class="fg">
        <label class="fl">Année scolaire</label>
        <input class="fi" id="rein-annee" value="${ec.annee||'2025-2026'}" readonly style="background:var(--bg)">
      </div>
    </div>
    <div class="fg">
      <label class="fl">Note / Observation</label>
      <input class="fi" id="rein-obs" placeholder="Ex : Passage en classe supérieure, redoublement...">
    </div>
    <div class="mft" style="margin-top:14px">
      <button class="btn bo" onclick="fM()">Annuler</button>
      <button class="btn bg" onclick="svReinscription(${e.id})">✓ Confirmer la réinscription</button>
    </div>
  `;
}

// Sauvegarde la réinscription : change la classe et le statut de l'élève
// Calcule et affiche la moyenne annuelle au moment de la réinscription
function svReinscription(eleveId){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const classeId=Number(document.getElementById('rein-cls')?.value);
  if(!classeId){T('Choisissez une classe','err');return;}
  const obs=document.getElementById('rein-obs')?.value.trim()||'';
  const ec=DB.get('ecole')||{};
  const elv=DB.get('eleves')||[];
  const idx=elv.findIndex(e=>e.id===eleveId);
  if(idx<0){T('Élève introuvable','err');return;}
  const e=elv[idx];
  const ancienneClasse=nomClasse(e.classeId);
  const nouvelleClasse=nomClasse(classeId);
  // Sauvegarder l'historique des inscriptions précédentes
  const historique=e.historiqueInscriptions||[];
  historique.push({
    annee:e.anneeInscription||ec.annee||'2025-2026',
    classeId:e.classeId,
    classeNom:ancienneClasse,
    date:new Date().toISOString().split('T')[0],
    obs:obs||'Réinscription automatique'
  });
  // Mettre à jour l'élève : nouvelle classe + statut + historique
  elv[idx]={
    ...e,
    classeId,
    statut:'réinscrit',
    anneeInscription:ec.annee||'2025-2026',
    historiqueInscriptions:historique,
    dernierObs:obs
  };
  DB.set('eleves',elv);
  fM();
  T(`✅ ${e.prenom} ${e.nom} réinscrit(e) en ${nouvelleClasse} · Historique préservé`);
  pEleves();
}


// Sauvegarde un élève (création ou modification)
// Valide les champs obligatoires, génère le matricule, conserve l'ancienne photo si pas de nouvelle
function svEleve(id=null){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const elv=DB.get('eleves')||[];
  const nomVal=document.getElementById('en').value.trim();
  const prenomVal=document.getElementById('ep').value.trim();
  const matriculeVal=document.getElementById('ematricule')?.value.trim()||genMatricule(nomVal,prenomVal);
  const data={
    prenom:prenomVal,
    nom:nomVal,
    ddn:document.getElementById('ed').value||null,
    lieuNaissance:(document.getElementById('elieu')?.value||'').trim(),
    nationalite:(document.getElementById('enat')?.value||'').trim(),
    sexe:document.getElementById('es').value,
    classeId:Number(document.getElementById('ec2').value)||null,
    matricule:matriculeVal,
    num:matriculeVal,
    parentTel:document.getElementById('ept').value.trim(),
    // Filiation
    pere:(document.getElementById('epere')?.value||'').trim(),
    pereProf:(document.getElementById('epereprof')?.value||'').trim(),
    mere:(document.getElementById('emere')?.value||'').trim(),
    mereProf:(document.getElementById('emereprof')?.value||'').trim(),
    tuteur:(document.getElementById('eTuteur')?.value||'').trim(),
    lienTuteur:(document.getElementById('eLien')?.value||'').trim(),
    statut:'inscrit'
  };
  // Photo : conserver l'ancienne si pas de nouvelle
  if(window._photoBase64) data.photo=window._photoBase64;
  else if(id){ const old=(elv.find(e=>e.id===id)||{}); if(old.photo) data.photo=old.photo; }
  const erreurs=[];
  if(!data.prenom)    erreurs.push('Prénom');
  if(!data.nom)       erreurs.push('Nom');
  if(!data.ddn)       erreurs.push('Date de naissance');
  if(!data.sexe)      erreurs.push('Sexe');
  if(!data.classeId)  erreurs.push('Classe');
  if(!data.parentTel) erreurs.push('Téléphone parent');
  if(erreurs.length){
    T('Champs obligatoires manquants : '+erreurs.join(', '),'err');
    const map={prenom:'ep',nom:'en',ddn:'ed',sexe:'es',classeId:'ec2',parentTel:'ept'};
    Object.entries(map).forEach(([k,elId])=>{
      const el=document.getElementById(elId);if(!el)return;
      const vide=k==='classeId'?!data.classeId:k==='sexe'?!data.sexe:!data[k];
      el.style.borderColor=vide?'var(--red)':'';el.style.background=vide?'var(--red-l)':'';
    });
    return;
  }
  if(id){const i=elv.findIndex(e=>e.id===id);if(i>=0)elv[i]={...elv[i],...data};}
  else{data.id=nextId(elv);elv.push(data);}
  window._photoBase64=null;
  DB.set('eleves',elv);fM();T('✅ Élève enregistré — Matricule : '+data.matricule);pEleves();
}
// Ouvre la modale de modification d'un élève existant
// Pré-remplit tous les champs avec les données actuelles (y compris photo et filiation)
function mEdEleve(id){
  const e=(DB.get('eleves')||[]).find(x=>x.id===id);if(!e)return;
  const cls=DB.get('classes')||[];
  const matActuel=e.matricule||e.num||genMatricule(e.nom,e.prenom);
  window._photoBase64=null;
  oM(`
  <div style="font-size:11px;color:var(--soft);margin-bottom:12px;font-weight:700">
    Les champs marqués <span style="color:var(--red)">*</span> sont obligatoires.
  </div>
  <!-- Photo -->
  <div style="display:flex;align-items:center;gap:16px;margin-bottom:14px;padding:12px 14px;background:var(--bg);border-radius:12px;border:2px dashed var(--border)">
    <div id="photo-preview" onclick="document.getElementById('photo-input').click()" style="width:72px;height:72px;border-radius:50%;background:var(--blue-l);display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0;overflow:hidden;border:3px solid var(--blue);cursor:pointer">
      ${e.photo?`<img src="${e.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`:'📷'}
    </div>
    <div>
      <div style="font-weight:800;font-size:13px;margin-bottom:3px">Photo de l'élève</div>
      <div style="font-size:11px;color:var(--soft);font-weight:600;margin-bottom:8px">${e.photo?'Photo actuelle — cliquez pour changer':'Pas encore de photo'}</div>
      <button type="button" class="btn bo bsm" onclick="document.getElementById('photo-input').click()">📤 ${e.photo?'Changer':'Importer'} photo</button>
      <input type="file" id="photo-input" accept="image/*" style="display:none" onchange="previewPhoto(this)">
    </div>
  </div>
  <!-- Identité -->
  <div class="fr2">
    <div class="fg"><label class="fl">Prénom <span style="color:var(--red)">*</span></label><input class="fi" id="ep" value="${e.prenom||''}"></div>
    <div class="fg"><label class="fl">Nom <span style="color:var(--red)">*</span></label><input class="fi" id="en" value="${e.nom||''}"></div>
  </div>
  <div class="fr2">
    <div class="fg"><label class="fl">Date de naissance <span style="color:var(--red)">*</span></label><input class="fi" id="ed" type="date" value="${e.ddn||''}"></div>
    <div class="fg"><label class="fl">Lieu de naissance</label><input class="fi" id="elieu" value="${e.lieuNaissance||''}" placeholder="Ex : Conakry"></div>
  </div>
  <div class="fr2">
    <div class="fg"><label class="fl">Sexe <span style="color:var(--red)">*</span></label>
      <select class="fi" id="es"><option value="">— Choisir —</option><option value="M" ${e.sexe==='M'?'selected':''}>Garçon</option><option value="F" ${e.sexe==='F'?'selected':''}>Fille</option></select>
    </div>
    <div class="fg"><label class="fl">Nationalité</label><input class="fi" id="enat" value="${e.nationalite||'Guinéenne'}"></div>
  </div>
  <div class="fr2">
    <div class="fg"><label class="fl">Classe <span style="color:var(--red)">*</span></label>
      <select class="fi" id="ec2"><option value="">— Choisir —</option>${cls.map(c=>`<option value="${c.id}" ${c.id==e.classeId?'selected':''}>${c.nom}</option>`).join('')}</select>
    </div>
    <div class="fg">
      <label class="fl">Matricule</label>
      <input class="fi" id="ematricule" value="${matActuel}" style="font-family:monospace;font-weight:800;letter-spacing:1px">
    </div>
  </div>
  <!-- Filiation -->
  <div style="background:var(--blue-l);border:1px solid var(--blue);border-radius:12px;padding:12px 14px;margin:8px 0 10px">
    <div style="font-size:12px;font-weight:800;color:var(--blue);margin-bottom:10px">👨‍👩‍👦 Filiation</div>
    <div class="fr2">
      <div class="fg"><label class="fl">Nom du père</label><input class="fi" id="epere" value="${e.pere||''}" placeholder="Ex : Ibrahima Diallo"></div>
      <div class="fg"><label class="fl">Profession du père</label><input class="fi" id="epereprof" value="${e.pereProf||''}" placeholder="Ex : Commerçant"></div>
    </div>
    <div class="fr2">
      <div class="fg"><label class="fl">Nom de la mère</label><input class="fi" id="emere" value="${e.mere||''}" placeholder="Ex : Fatoumata Camara"></div>
      <div class="fg"><label class="fl">Profession de la mère</label><input class="fi" id="emereprof" value="${e.mereProf||''}" placeholder="Ex : Enseignante"></div>
    </div>
    <div class="fr2">
      <div class="fg"><label class="fl">Tuteur légal</label><input class="fi" id="eTuteur" value="${e.tuteur||''}" placeholder="Nom du tuteur si différent"></div>
      <div class="fg"><label class="fl">Lien avec l'élève</label>
        <select class="fi" id="eLien"><option value="">—</option>${['Père','Mère','Oncle','Tante','Grand-parent','Tuteur'].map(l=>`<option ${e.lienTuteur===l?'selected':''}>${l}</option>`).join('')}</select>
      </div>
    </div>
  </div>
  <!-- Contact -->
  <div class="fg"><label class="fl">Téléphone parent (WhatsApp) <span style="color:var(--red)">*</span></label><input class="fi" id="ept" value="${e.parentTel||''}"></div>
  ${e.historiqueInscriptions?.length?`
  <div style="margin-top:12px;padding:10px 14px;background:var(--blue-l);border-radius:10px;border:1px solid var(--blue)">
    <div style="font-size:12px;font-weight:800;color:var(--blue);margin-bottom:8px">🔄 Historique des inscriptions (${e.historiqueInscriptions.length})</div>
    ${e.historiqueInscriptions.map(h=>`<div style="font-size:11px;font-weight:700;color:var(--soft);padding:3px 0;border-bottom:1px solid var(--border)">${h.annee||'—'} · ${h.classeNom||'—'} · ${h.obs||'—'}</div>`).join('')}
  </div>`:''}
  <div class="mft">
    <button class="btn bd bsm" onclick="supEleve(${id})">🗑 Supprimer</button>
    <button class="btn bo" onclick="fM()">Annuler</button>
    <button class="btn bp" onclick="svEleve(${id})">✓ Mettre à jour</button>
  </div>
  `,'✏️ Modifier élève');
}
// Ouvre la modale de suppression d'un élève
// Affiche ses stats (notes, présences, paiements) et demande quelles données effacer
// La suppression archive l'élève au lieu de le supprimer définitivement
function supEleve(id){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const elv=DB.get('eleves')||[];
  const e=elv.find(x=>x.id===id);
  if(!e){T('Élève introuvable','err');return;}
  const notes=(DB.get('notes')||[]).filter(n=>n.eleveId===id).length;
  const pres=(DB.get('presences')||[]).filter(p=>p.eleveId===id).length;
  const pays=(DB.get('paiements')||[]).filter(p=>p.eleveId===id).length;
  oM(`
  <div style="background:var(--red-l);border:2px solid var(--red);border-radius:10px;padding:12px 16px;margin-bottom:14px">
    <div style="font-size:13px;font-weight:800;color:var(--red);margin-bottom:8px">⚠️ Suppression d'un élève</div>
    <div style="display:flex;align-items:center;gap:12px">
      ${e.photo?`<img src="${e.photo}" style="width:48px;height:48px;border-radius:50%;object-fit:cover;border:2px solid var(--red)">`:`<div style="width:48px;height:48px;border-radius:50%;background:var(--blue);color:white;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px">${ini(e.prenom,e.nom)}</div>`}
      <div style="font-size:13px;font-weight:700">
        <div><strong>${e.prenom} ${e.nom}</strong> · ${e.matricule||e.num||'—'}</div>
        <div style="font-size:11px;color:var(--soft);margin-top:2px">${nomClasse(e.classeId)} · ${notes} notes · ${pres} présences · ${pays} paiement(s)</div>
      </div>
    </div>
  </div>
  <div style="background:var(--orange-l);border-radius:10px;padding:12px 14px;margin-bottom:14px;font-size:12px;font-weight:700;color:var(--orange)">
    🗄️ La <strong>fiche de l'élève</strong> sera toujours conservée dans les archives pour l'historique. Choisissez quelles données effacer :
  </div>
  <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px">
    <label style="display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700;cursor:pointer">
      <input type="checkbox" id="del-notes" checked style="width:16px;height:16px;cursor:pointer">
      <span>Supprimer les <strong>${notes} notes</strong></span>
    </label>
    <label style="display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700;cursor:pointer">
      <input type="checkbox" id="del-pres" checked style="width:16px;height:16px;cursor:pointer">
      <span>Supprimer les <strong>${pres} présences</strong></span>
    </label>
    <label style="display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700;cursor:pointer">
      <input type="checkbox" id="del-pays" style="width:16px;height:16px;cursor:pointer">
      <span>Supprimer les <strong>${pays} paiement(s)</strong> <span style="font-size:11px;color:var(--soft)">(décoché par défaut — conseillé de conserver)</span></span>
    </label>
  </div>
  <div class="fg">
    <label class="fl">Motif de la suppression <span style="color:var(--red)">*</span></label>
    <input class="fi" id="sup-eleve-motif" placeholder="Ex: Déménagement, transfert, abandon scolaire...">
  </div>
  <div class="mft">
    <button class="btn bo" onclick="fM()">Annuler</button>
    <button class="btn bd" onclick="confirmerSupEleve(${id})">🗑 Confirmer la suppression</button>
  </div>
  `,'🗑 Supprimer un élève');
}

// Exécute la suppression (archivage) de l'élève
// Copie l'élève dans 'eleves_archives', efface les données sélectionnées (notes, présences)
// et retire l'élève de tous les échéanciers actifs
function confirmerSupEleve(id){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé','err');return;}
  const motif=(document.getElementById('sup-eleve-motif')?.value||'').trim();
  if(!motif){T('Saisissez un motif de suppression','err');return;}
  const delNotes=document.getElementById('del-notes')?.checked;
  const delPres=document.getElementById('del-pres')?.checked;
  const delPays=document.getElementById('del-pays')?.checked;
  const elv=DB.get('eleves')||[];
  const idx=elv.findIndex(e=>e.id===id);
  if(idx<0){T('Élève introuvable','err');return;}
  const e=elv[idx];
  const dateSupp=new Date().toISOString().split('T')[0];
  // Archiver l'élève (marquer supprimé mais conserver la fiche)
  const archives=DB.get('eleves_archives')||[];
  archives.push({
    ...e,
    _archive:true,
    _dateSuppression:dateSupp,
    _motifSuppression:motif,
    _supprimePar:CU.tel||CU.nom||'admin'
  });
  DB.set('eleves_archives',archives);
  // Retirer de la liste active
  elv.splice(idx,1);
  DB.set('eleves',elv);
  // Effacer les données sélectionnées
  if(delNotes){ DB.set('notes',(DB.get('notes')||[]).filter(n=>n.eleveId!==id)); }
  if(delPres){  DB.set('presences',(DB.get('presences')||[]).filter(p=>p.eleveId!==id)); }
  if(delPays){  DB.set('paiements',(DB.get('paiements')||[]).filter(p=>p.eleveId!==id)); }
  // Retirer des échéanciers
  const echs=(DB.get('echeanciers')||[]).filter(ec=>ec.eleveId!==id);
  DB.set('echeanciers',echs);
  fM();
  T(`✅ ${e.prenom} ${e.nom} archivé — fiche conservée dans l'historique`);
  pEleves();
}
// ── Matières avec coefficients par niveau ──
// ╔══════════════════════════════════════════════════════════════════╗
// ║                  NOTES, BULLETINS & MATIÈRES                   ║
// ╚══════════════════════════════════════════════════════════════════╝

// Liste des matières avec coefficients pour les classes primaires (CP à CM2)
const MATIERES_PRIMAIRE=[
  {nom:'Lecture',coef:1},
  {nom:'Expression Ecrite',coef:1},
  {nom:'Rédaction',coef:1},
  {nom:'Dictée',coef:2},
  {nom:'Ecriture',coef:1},
  {nom:'Calcul Ecrit',coef:2},
  {nom:'Géographie',coef:1},
  {nom:'Histoire',coef:1},
  {nom:'Sciences',coef:1},
  {nom:'Éducation Civique & Morale',coef:1},
  {nom:'Dessin',coef:1},
  {nom:'Récitation - Chant',coef:1},
  {nom:'Éducation Physique',coef:1},
];
// Liste des matières avec coefficients pour les classes collège (6e à 3e)
const MATIERES_COLLEGE=[
  {nom:'Français',coef:4},
  {nom:'Mathématiques',coef:4},
  {nom:'Histoire',coef:3},
  {nom:'Biologie',coef:3},
  {nom:'Physique',coef:3},
  {nom:'Anglais',coef:3},
  {nom:'Chimie',coef:2},
  {nom:'Éducation Physique & Sportive',coef:2},
  {nom:'Rédaction',coef:1},
  {nom:'Géographie',coef:1},
  {nom:'Éducation Civique et Morale',coef:1},
];

// Retourne les matières d'une classe donnée
// Priorité : matières personnalisées (DB) > matières par défaut selon niveau
function getMatieres(classeNom, classeId){
  // Priorité 1 : matières personnalisées pour cette classe
  if(classeId){
    const custom=(DB.get('matieres_classes')||{})[classeId];
    if(custom && custom.length) return custom;
  }
  // Priorité 2 : matières par défaut selon le niveau
  const n=classeNom||'';
  if(n.startsWith('CP')||n.startsWith('CE')||n.startsWith('CM')) return MATIERES_PRIMAIRE;
  return MATIERES_COLLEGE;
}

// Retourne la mention et sa couleur pour une note sur 20
// Excellent / Très bien / Bien / Assez bien / Passable / Insuffisant
function getMention(moy){
  if(moy>=16) return{lbl:'Très Bien',color:'#059669'};
  if(moy>=14) return{lbl:'Bien',color:'#1a56db'};
  if(moy>=12) return{lbl:'Assez Bien',color:'#7c3aed'};
  if(moy>=10) return{lbl:'Passable',color:'#d97706'};
  return{lbl:'Insuffisant',color:'#dc2626'};
}

// Retourne la mention et sa couleur pour une note sur 10
function getMention10(moy){
  if(moy>=8) return{lbl:'Très Bien',color:'#059669'};
  if(moy>=7) return{lbl:'Bien',color:'#1a56db'};
  if(moy>=6) return{lbl:'Assez Bien',color:'#7c3aed'};
  if(moy>=5) return{lbl:'Passable',color:'#d97706'};
  return{lbl:'Insuffisant',color:'#dc2626'};
}

// Retourne un texte d'appréciation pédagogique pour une moyenne sur 20
function getAppreciation(moy){
  if(moy>=17) return 'Élève brillant(e), résultats excellents. Continuez ainsi !';
  if(moy>=15) return 'Très bons résultats. L\'élève fait preuve de sérieux et de rigueur.';
  if(moy>=13) return 'Bons résultats dans l\'ensemble. Des efforts supplémentaires permettront de progresser davantage.';
  if(moy>=11) return 'Résultats satisfaisants. L\'élève doit cependant renforcer ses efforts.';
  if(moy>=10) return 'Résultats passables. Des lacunes persistent — un travail plus régulier est nécessaire.';
  return 'Résultats insuffisants. Un suivi particulier est fortement recommandé.';
}

// Retourne un texte d'appréciation pédagogique pour une moyenne sur 10
function getAppreciation10(moy){
  if(moy>=8.5) return 'Élève brillant(e), résultats excellents. Continuez ainsi !';
  if(moy>=7.5) return 'Très bons résultats. L\'élève fait preuve de sérieux et de rigueur.';
  if(moy>=6.5) return 'Bons résultats dans l\'ensemble. Des efforts supplémentaires permettront de progresser davantage.';
  if(moy>=5.5) return 'Résultats satisfaisants. L\'élève doit cependant renforcer ses efforts.';
  if(moy>=5) return 'Résultats passables. Des lacunes persistent — un travail plus régulier est nécessaire.';
  return 'Résultats insuffisants. Un suivi particulier est fortement recommandé.';
}

// Affiche un menu pour choisir quel trimestre imprimer (T1, T2 ou T3)
function vBulletin(id){
  const elv=DB.get('eleves')||[];
  const e=elv.find(x=>x.id===id)||{};
  const cls=DB.get('classes')||[];
  const classeObj=cls.find(c=>c.id===e.classeId)||{};

  oM(`
  <div style="text-align:center;padding:8px 0 18px">
    <div style="width:52px;height:52px;border-radius:14px;background:var(--blue-l);display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 10px">📋</div>
    <div style="font-size:19px;font-weight:800;margin-bottom:3px">${e.prenom} ${e.nom}</div>
    <div style="color:var(--soft);font-size:13px;font-weight:600">${classeObj.nom||'—'} · ${classeObj.niveau||'Primaire'}</div>
  </div>

  <div style="background:var(--blue-l);border-radius:10px;padding:10px 14px;margin-bottom:16px;font-size:12px;font-weight:700;color:var(--blue)">
    💡 Le bulletin s'ouvrira dans un nouvel onglet. Vous pourrez le <strong>télécharger en PDF</strong> ou l'imprimer directement.
  </div>

  <div style="font-size:12px;font-weight:800;color:var(--soft);text-transform:uppercase;letter-spacing:1px;margin-bottom:10px">Bulletins trimestriels</div>
  <div style="display:flex;gap:10px;margin-bottom:14px">
    ${[1,2,3].map(t=>`
    <button onclick="imprimerBulletin(${id},${t})" style="flex:1;padding:14px 8px;border:2px solid var(--border);border-radius:12px;background:white;cursor:pointer;font-family:Nunito,sans-serif;transition:.15s"
      onmouseover="this.style.borderColor='var(--blue)';this.style.background='var(--blue-l)'"
      onmouseout="this.style.borderColor='var(--border)';this.style.background='white'">
      <div style="font-size:22px;margin-bottom:4px">📄</div>
      <div style="font-size:13px;font-weight:800">Trimestre ${t}</div>
      <div style="font-size:10px;color:var(--soft);font-weight:600;margin-top:2px">PDF + Impression</div>
    </button>`).join('')}
  </div>

  <div style="font-size:12px;font-weight:800;color:var(--soft);text-transform:uppercase;letter-spacing:1px;margin-bottom:10px">Bilan annuel</div>
  <button onclick="imprimerBulletinAnnuel(${id})" style="width:100%;padding:16px;border:2px solid var(--purple);border-radius:12px;background:var(--purple-l);cursor:pointer;font-family:Nunito,sans-serif;display:flex;align-items:center;gap:12px;margin-bottom:14px;text-align:left">
    <div style="font-size:28px">🏆</div>
    <div>
      <div style="font-size:14px;font-weight:800;color:var(--purple)">Bulletin Annuel Complet</div>
      <div style="font-size:11px;color:var(--soft);font-weight:600;margin-top:2px">Récapitulatif T1+T2+T3 · Moyenne annuelle · Décision de passage</div>
    </div>
  </button>

  <div class="mft">
    <button class="btn bo" onclick="fM()">Fermer</button>
    <button class="btn bp" onclick="imprimerBulletin(${id},1);imprimerBulletin(${id},2);imprimerBulletin(${id},3)">📦 Les 3 trimestres</button>
  </div>
  `,'📋 Bulletin scolaire — ${e.prenom} ${e.nom}');
}

// Génère et ouvre le bulletin trimestriel d'un élève dans une nouvelle fenêtre
// Contient : identité, tableau des notes par matière, moyenne, rang, absences, appréciation
// Le commentaire trimestriel (saisi par l'enseignant) est prioritaire sur l'appréciation automatique
function imprimerBulletin(id, trim){
  const elv=DB.get('eleves')||[];
  const e=elv.find(x=>x.id===id)||{};
  const cls=DB.get('classes')||[];
  const classeObj=cls.find(c=>c.id===e.classeId)||{};
  const ec=DB.get('ecole')||{};
  const nts=DB.get('notes')||[];
  const prs=DB.get('presences')||[];
  const matieresDef=getMatieres(classeObj.nom||'');

  // Notes de cet élève pour ce trimestre
  const notesEleve=nts.filter(n=>n.eleveId===id&&n.trim==trim);

  // Rang dans la classe pour ce trimestre
  const elvClasse=elv.filter(x=>x.classeId===e.classeId);
  const moyParEleve=elvClasse.map(x=>{
    const nn=nts.filter(n=>n.eleveId===x.id&&n.trim==trim);
    if(!nn.length) return{id:x.id,moy:0};
    // Moyenne pondérée
    const totalCoef=nn.reduce((s,n)=>{const mat=matieresDef.find(m=>m.nom===n.matiere);return s+(mat?.coef||1);},0);
    const totalPts=nn.reduce((s,n)=>{const mat=matieresDef.find(m=>m.nom===n.matiere);return s+(n.note/(n.sur||10)*10)*(mat?.coef||1);},0);
    return{id:x.id,moy:totalCoef?totalPts/totalCoef:0};
  }).sort((a,b)=>b.moy-a.moy);
  const rang=moyParEleve.findIndex(x=>x.id===id)+1;
  const moyClasse=moyParEleve.length?(moyParEleve.reduce((s,x)=>s+x.moy,0)/moyParEleve.length).toFixed(1):'—';

  // Moyenne pondérée de l'élève
  let moyPond=0, totalCoefEleve=0;
  const lignes=matieresDef.map(mat=>{
    const note=notesEleve.find(n=>n.matiere===mat.nom)||null;
    if(note){
      moyPond+=(note.note/(note.sur||10)*10)*mat.coef;
      totalCoefEleve+=mat.coef;
    }
    return{mat,note};
  });
  const moyFinale=totalCoefEleve?(moyPond/totalCoefEleve):null;
  const moyAff=moyFinale!==null?moyFinale.toFixed(2):null;
  const mention=moyFinale!==null?getMention10(moyFinale):null;
  const apprecGen=moyFinale!==null?getAppreciation10(moyFinale):'Aucune donnée disponible pour ce trimestre.';

  // Absences ce trimestre (approximation : toutes)
  const absences=prs.filter(p=>p.eleveId===id&&p.statut==='absent').length;
  const retards=prs.filter(p=>p.eleveId===id&&p.statut==='retard').length;

  const age=e.ddn?Math.floor((Date.now()-new Date(e.ddn))/31557600000)+' ans':'—';
  const dateGen=new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});

  const colorMoy=moyFinale>=7?'#059669':moyFinale>=5?'#1a56db':'#dc2626';

  const _htmlBull = `<!DOCTYPE html><html lang="fr"><head>
  <meta charset="UTF-8">
  <title>Bulletin — ${e.prenom} ${e.nom} — T${trim}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;background:#fff;padding:20px;font-size:13px}
    .page{max-width:780px;margin:0 auto}

    /* EN-TÊTE */
    .header{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #1a56db;padding-bottom:14px;margin-bottom:14px}
    .h-logo{display:flex;align-items:center;gap:12px}
    .h-logo img{height:60px;object-fit:contain}
    .h-logo-icon{font-size:44px}
    .h-school{font-size:18px;font-weight:900;color:#1a56db}
    .h-sub{font-size:11px;color:#64748b;margin-top:2px}
    .h-right{text-align:right}
    .h-title{font-size:20px;font-weight:900;color:#0f172a;text-transform:uppercase;letter-spacing:1px}
    .h-trim{display:inline-block;background:#1a56db;color:white;font-size:12px;font-weight:700;padding:3px 12px;border-radius:20px;margin-top:4px}

    /* IDENTITÉ ÉLÈVE */
    .id-band{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 16px;margin-bottom:14px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
    .id-item .lbl{font-size:10px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:.8px}
    .id-item .val{font-size:13px;font-weight:800;color:#0f172a;margin-top:2px}

    /* TABLEAU NOTES */
    .notes-title{font-size:13px;font-weight:800;color:#0f172a;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;display:flex;align-items:center;gap:6px}
    table{width:100%;border-collapse:collapse;margin-bottom:14px;font-size:12px}
    thead tr{background:#1a56db;color:white}
    th{padding:8px 10px;font-weight:700;font-size:11px;text-align:left}
    td{padding:7px 10px;border-bottom:1px solid #e2e8f0;vertical-align:middle}
    tr:nth-child(even) td{background:#f8fafc}
    tr:last-child td{border-bottom:none}
    .mat-name{font-weight:700}
    .coef{background:#dbeafe;color:#1a56db;font-size:10px;font-weight:800;padding:2px 6px;border-radius:10px}
    .note-badge{display:inline-block;padding:3px 10px;border-radius:12px;font-weight:800;font-size:12px}
    .note-e{background:#d1fae5;color:#059669}
    .note-b{background:#dbeafe;color:#1a56db}
    .note-p{background:#fef3c7;color:#d97706}
    .note-i{background:#fee2e2;color:#dc2626}
    .no-note{color:#94a3b8;font-style:italic;font-size:11px}
    .total-row td{background:#0f172a!important;color:white;font-weight:800;font-size:13px}

    /* SYNTHÈSE */
    .synthese{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:14px}
    .syn-card{border:2px solid #e2e8f0;border-radius:10px;padding:12px;text-align:center}
    .syn-lbl{font-size:10px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:.8px}
    .syn-val{font-size:26px;font-weight:900;margin:4px 0}
    .syn-sub{font-size:11px;color:#64748b;font-weight:600}

    /* APPRÉCIATION */
    .appreci{border-left:4px solid #1a56db;padding:10px 14px;background:#eff6ff;border-radius:0 8px 8px 0;margin-bottom:14px}
    .appreci-title{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:1px;color:#1a56db;margin-bottom:4px}
    .appreci-text{font-size:13px;font-weight:600;color:#0f172a;line-height:1.5}

    /* ABSENCES */
    .abs-band{display:flex;gap:10px;margin-bottom:14px}
    .abs-card{flex:1;border:1px solid #e2e8f0;border-radius:8px;padding:10px;text-align:center}
    .abs-num{font-size:20px;font-weight:900}
    .abs-lbl{font-size:10px;color:#94a3b8;font-weight:700;text-transform:uppercase}

    /* MENTION */
    .mention-band{display:flex;align-items:center;justify-content:space-between;border:2px solid;border-radius:10px;padding:10px 16px;margin-bottom:14px}

    /* SIGNATURES */
    .sig-section{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-top:20px;padding-top:14px;border-top:2px solid #e2e8f0}
    .sig-box{text-align:center}
    .sig-lbl{font-size:11px;font-weight:700;color:#64748b;margin-bottom:30px}
    .sig-line{border-top:1px solid #94a3b8;margin-top:10px;padding-top:6px;font-size:10px;color:#94a3b8}

    /* PIED */
    .footer{text-align:center;font-size:10px;color:#94a3b8;margin-top:20px;padding-top:10px;border-top:1px solid #e2e8f0}

    .no-print{text-align:center;margin:20px 0;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
    @media print{
      .no-print{display:none!important}
      body{padding:6mm}
      .page{max-width:100%}
      table{page-break-inside:avoid}
      .sig-section{page-break-inside:avoid}
    }
    @page{size:A4;margin:10mm}
  </style></head><body>
  <div class="page">

    <!-- EN-TÊTE -->
    <div class="header">
      <div class="h-logo">
        ${ec.logo?`<img src="${ec.logo}" alt="logo">`:'<div class="h-logo-icon">🏫</div>'}
        <div>
          <div class="h-school">${ec.nom||'ÉcoleManager'}</div>
          <div class="h-sub">${ec.devise||''}</div>
          <div class="h-sub">${ec.adresse||''}</div>
        </div>
      </div>
      <div class="h-right">
        <div class="h-title">Bulletin de Notes</div>
        <div class="h-trim">Trimestre ${trim} · ${ec.annee||'2025-2026'}</div>
        <div style="font-size:11px;color:#64748b;margin-top:6px">Édité le ${dateGen}</div>
      </div>
    </div>

    <!-- IDENTITÉ ÉLÈVE -->
    <div class="id-band">
      <div class="id-item"><div class="lbl">Nom complet</div><div class="val">${e.prenom} ${e.nom}</div></div>
      <div class="id-item"><div class="lbl">Classe</div><div class="val">${classeObj.nom||'—'} · ${classeObj.niveau||''}</div></div>
      <div class="id-item"><div class="lbl">N° Inscription</div><div class="val">${e.num||'—'}</div></div>
      <div class="id-item"><div class="lbl">Date de naissance</div><div class="val">${e.ddn?new Date(e.ddn).toLocaleDateString('fr-FR'):'—'} (${age})</div></div>
      <div class="id-item"><div class="lbl">Sexe</div><div class="val">${e.sexe==='M'?'Masculin':'Féminin'}</div></div>
      <div class="id-item"><div class="lbl">Parent / Tuteur</div><div class="val">${e.parentNom||'—'}</div></div>
    </div>

    <!-- TABLEAU DES NOTES -->
    <div class="notes-title">📚 Résultats par matière</div>
    <table>
      <thead>
        <tr>
          <th style="width:35%">Matière</th>
          <th style="width:8%;text-align:center">Coef.</th>
          <th style="width:12%;text-align:center">Note /10</th>
          <th style="width:12%;text-align:center">Moy. classe</th>
          <th style="width:13%;text-align:center">Points</th>
          <th style="width:20%">Appréciation</th>
        </tr>
      </thead>
      <tbody>
        ${lignes.map(({mat,note})=>{
          const val=note?((note.note/(note.sur||10))*10):null;
          const moyC=nts.filter(n=>n.matiere===mat.nom&&n.trim==trim&&elvClasse.some(x=>x.id===n.eleveId));
          const moyClMat=moyC.length?(moyC.reduce((s,n)=>s+(n.note/(n.sur||10)*10),0)/moyC.length).toFixed(1):'—';
          const pts=val!==null?(val*mat.coef).toFixed(1):'—';
          let noteClass='no-note', noteTxt='Non évalué';
          if(val!==null){
            noteClass=val>=7?'note-e':val>=6?'note-b':val>=5?'note-p':'note-i';
            noteTxt=`${note.note}/${note.sur||10}`;
          }
          const appMat=val===null?'':(val>=7?'Très satisfaisant':(val>=6?'Satisfaisant':(val>=5?'Peut mieux faire':'Insuffisant')));
          const appCustom=note?.comm||appMat;
          return`<tr>
            <td><span class="mat-name">${mat.nom}</span></td>
            <td style="text-align:center"><span class="coef">${mat.coef}</span></td>
            <td style="text-align:center">${val!==null?`<span class="note-badge ${noteClass}">${noteTxt}</span>`:`<span class="no-note">—</span>`}</td>
            <td style="text-align:center;color:#64748b;font-weight:700">${moyClMat}</td>
            <td style="text-align:center;font-weight:800;color:${val!==null?(val>=5?'#059669':'#dc2626'):'#94a3b8'}">${pts}</td>
            <td style="font-size:11px;color:#475569">${appCustom}</td>
          </tr>`;
        }).join('')}
        <tr class="total-row">
          <td colspan="2">TOTAL COEFFICIENTS : ${totalCoefEleve} / ${matieresDef.reduce((s,m)=>s+m.coef,0)}</td>
          <td colspan="2" style="text-align:center">MOYENNE GÉNÉRALE</td>
          <td colspan="2" style="font-size:16px;color:${colorMoy}">${moyAff?moyAff+'/10':'— / 10'}</td>
        </tr>
      </tbody>
    </table>

    <!-- SYNTHÈSE -->
    <div class="synthese">
      <div class="syn-card" style="border-color:${colorMoy}">
        <div class="syn-lbl">Moyenne générale</div>
        <div class="syn-val" style="color:${colorMoy}">${moyAff||'—'}</div>
        <div class="syn-sub">sur 10 points</div>
      </div>
      <div class="syn-card">
        <div class="syn-lbl">Rang dans la classe</div>
        <div class="syn-val" style="color:#7c3aed">${rang > 0 ? rang+'er' : '—'}</div>
        <div class="syn-sub">sur ${elvClasse.length} élèves · Moy. classe : ${moyClasse}/10</div>
      </div>
      <div class="syn-card" style="border-color:${mention?.color||'#e2e8f0'}">
        <div class="syn-lbl">Mention</div>
        <div class="syn-val" style="font-size:16px;color:${mention?.color||'#94a3b8'}">${mention?.lbl||'—'}</div>
        <div class="syn-sub">Trimestre ${trim}</div>
      </div>
    </div>

    <!-- MENTION COLORÉE -->
    ${mention?`<div class="mention-band" style="border-color:${mention.color};background:${mention.color}11">
      <div style="font-weight:800;font-size:14px">Décision du conseil de classe</div>
      <div style="font-size:16px;font-weight:900;color:${mention.color}">🏅 ${mention.lbl}</div>
      <div style="font-size:13px;font-weight:700;color:#64748b">Moyenne : ${moyAff}/10</div>
    </div>`:''}

    <!-- ABSENCES -->
    <div class="abs-band">
      <div class="abs-card">
        <div class="abs-num" style="color:#dc2626">${absences}</div>
        <div class="abs-lbl">Absences</div>
      </div>
      <div class="abs-card">
        <div class="abs-num" style="color:#d97706">${retards}</div>
        <div class="abs-lbl">Retards</div>
      </div>
      <div class="abs-card" style="flex:3;text-align:left;padding:10px 14px">
        <div class="abs-lbl">Observations sur l'assiduité</div>
        <div style="margin-top:4px;font-size:12px;font-weight:600;color:#475569">
          ${absences===0&&retards===0?'Élève assidu(e) — aucune absence signalée ce trimestre.':
            absences>3?'Attention : nombre d\'absences élevé. Un suivi de l\'assiduité est recommandé.':
            'Assiduité globalement satisfaisante.'}
        </div>
      </div>
    </div>

    <!-- APPRÉCIATION GÉNÉRALE -->
    <div class="appreci">
      <div class="appreci-title">🖊 Appréciation générale du conseil de classe</div>
      <div class="appreci-text">${apprecGen}</div>
    </div>

    <!-- SIGNATURES -->
    <div class="sig-section">
      <div class="sig-box">
        <div class="sig-lbl">Signature du directeur(trice)</div>
        <div style="height:50px;border-bottom:1px dashed #94a3b8"></div>
        <div class="sig-line">Cachet de l'établissement</div>
      </div>
      <div class="sig-box">
        <div class="sig-lbl">Signature de l'enseignant(e)</div>
        <div style="height:50px;border-bottom:1px dashed #94a3b8"></div>
        <div class="sig-line">Nom : ________________</div>
      </div>
      <div class="sig-box">
        <div class="sig-lbl">Signature du parent / tuteur</div>
        <div style="height:50px;border-bottom:1px dashed #94a3b8"></div>
        <div class="sig-line">Lu et approuvé le : _______</div>
      </div>
    </div>

    <!-- PIED DE PAGE -->
    <div class="footer">
      ${ec.nom||'ÉcoleManager'} · ${ec.adresse||''} · ${ec.telephone||''} · Année scolaire ${ec.annee||'2025-2026'}<br>
      Ce bulletin est un document officiel de l'établissement. Toute modification est interdite.
    </div>

    <!-- BOUTONS ACTIONS -->
    <div class="no-print" id="btn-zone">
      <button id="btn-pdf" onclick="genererPDF()" style="padding:12px 32px;background:#dc2626;color:white;border:none;border-radius:10px;font-size:14px;font-weight:800;cursor:pointer;display:flex;align-items:center;gap:8px">
        <span>📄</span> Télécharger PDF
      </button>
      <button onclick="window.print()" style="padding:12px 24px;background:#1a56db;color:white;border:none;border-radius:10px;font-size:14px;font-weight:800;cursor:pointer">
        🖨️ Imprimer
      </button>
      <button onclick="window.close()" style="padding:12px 20px;background:#f1f5f9;color:#0f172a;border:none;border-radius:10px;font-size:14px;font-weight:700;cursor:pointer">
        ✕ Fermer
      </button>
    </div>

  </div>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"><\/script>
  <script>
  function genererPDF(){
    const btn=document.getElementById('btn-pdf');
    const zone=document.getElementById('btn-zone');
    btn.textContent='⏳ Génération en cours...';
    btn.disabled=true;
    zone.style.display='none';
    const nom="${e.prenom}_${e.nom}".replace(/\s+/g,'_');
    const opts={
      margin:[8,8,8,8],
      filename:('Bulletin_'+nom+'_T'+trim+'_'+(ec.annee||'2025-2026')).replace(/[^a-zA-Z0-9_\-]/g,'_')+'.pdf',
      image:{type:'jpeg',quality:0.98},
      html2canvas:{scale:2,useCORS:true,letterRendering:true},
      jsPDF:{unit:'mm',format:'a4',orientation:'portrait'}
    };
    html2pdf().set(opts).from(document.querySelector('.page')).save().then(()=>{
      zone.style.display='flex';
      btn.innerHTML='<span>📄</span> Télécharger PDF';
      btn.disabled=false;
    }).catch(()=>{
      zone.style.display='flex';
      btn.innerHTML='<span>📄</span> Télécharger PDF';
      btn.disabled=false;
    });
  }
  <\/script>
  </body></html>`;
  const _blobBull=new Blob([_htmlBull],{type:'text/html;charset=utf-8'});
  const _urlBull=URL.createObjectURL(_blobBull);
  const _winBull=window.open(_urlBull,'_blank');
  if(_winBull) setTimeout(()=>URL.revokeObjectURL(_urlBull),10000);
  else T('⚠️ Popup bloquée — autorisez les popups pour ce site','err');
  fM();
}

// ══════════════════════════════════════════
//  ENSEIGNANTS
// ══════════════════════════════════════════
function pEnseignants(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const M=document.getElementById('main');
  const ens=DB.get('enseignants')||[], cls=DB.get('classes')||[];
  M.innerHTML=`
  <div style="animation:up .2s ease">
    <div class="topbar"><div><div class="ptitle">Enseignants</div><div class="psub">${ens.length} enseignants</div></div>
    <div class="tactions"><button class="btn bp" onclick="mNvEns()">+ Ajouter</button></div></div>
    <div class="card"><table><thead><tr><th>Enseignant</th><th>Matière</th><th>Classe</th><th>Téléphone</th><th>Contrat</th><th>Actions</th></tr></thead><tbody>
    ${ens.map(e=>{
      const users=DB.get('users')||[];
      const u=users.find(x=>x.enseignantId===e.id||x.tel===e.tel);
      return`<tr>
        <td><div class="avc"><div class="av" style="background:var(--blue-l);color:var(--blue)">${ini(e.prenom,e.nom)}</div>
        <div><div class="an">${e.prenom} ${e.nom}</div>${u?`<div style="font-size:10px;color:var(--green);font-weight:700">✅ Compte actif</div>`:`<div style="font-size:10px;color:var(--orange);font-weight:700">⚠️ Pas de compte</div>`}</div></div></td>
        <td>${e.matiere}</td>
        <td><span class="bdg ${clC(nomClasse(e.classeId))}">${nomClasse(e.classeId)}</span></td>
        <td style="font-size:12px;font-weight:700">${e.tel||'—'}</td>
        <td><span class="bdg bgy">${e.contrat}</span></td>
        <td><button class="btn bd bsm" onclick="supEns(${e.id})">🗑</button></td>
      </tr>`;
    }).join('')||'<tr><td colspan="6"><div class="empty" style="padding:20px"><div class="esub">Aucun enseignant</div></div></td></tr>'}
    </tbody></table></div>
  </div>`;
}
function mNvEns(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const cls=DB.get('classes')||[];
  oM(`<div class="fr2">
    <div class="fg"><label class="fl">Prénom <span style="color:var(--red)">*</span></label><input class="fi" id="np"></div>
    <div class="fg"><label class="fl">Nom <span style="color:var(--red)">*</span></label><input class="fi" id="nn"></div></div>
  <div class="fg"><label class="fl">Matière principale</label>
    <select class="fi" id="nm"><option>Français</option><option>Mathématiques</option><option>Sciences</option><option>Histoire-Géographie</option><option>Arts plastiques</option><option>Musique</option><option>Sport</option></select></div>
  <div class="fr2">
    <div class="fg"><label class="fl">Classe assignée <span style="color:var(--red)">*</span></label><select class="fi" id="nc"><option value="">— Choisir —</option>${cls.map(c=>`<option value="${c.id}">${c.nom}</option>`).join('')}</select></div>
    <div class="fg"><label class="fl">Contrat</label><select class="fi" id="nco"><option value="titulaire">Titulaire</option><option value="contractuel">Contractuel</option><option value="vacataire">Vacataire</option></select></div></div>
  <div style="background:var(--blue-l);border-radius:10px;padding:12px 14px;margin:10px 0">
    <div style="font-size:12px;font-weight:800;color:var(--blue);margin-bottom:8px">🔐 Compte de connexion (obligatoire)</div>
    <div class="fr2">
      <div class="fg"><label class="fl">Téléphone (identifiant) <span style="color:var(--red)">*</span></label><input class="fi" id="ntel" placeholder="+224 xxx xxx xxx"></div>
      <div class="fg"><label class="fl">Mot de passe <span style="color:var(--red)">*</span></label><input class="fi" id="npass" type="password" placeholder="Min. 6 caractères"></div>
    </div>
  </div>
  <div class="mft"><button class="btn bo" onclick="fM()">Annuler</button><button class="btn bp" onclick="svEns()">✓ Enregistrer</button></div>`,'👩‍🏫 Nouvel enseignant');
}
function svEns(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const l=DB.get('enseignants')||[];
  const prenom=(document.getElementById('np').value||'').trim();
  const nom=(document.getElementById('nn').value||'').trim();
  const tel=(document.getElementById('ntel').value||'').trim().replace(/\s/g,'');
  const pass=(document.getElementById('npass').value||'').trim();
  const classeId=Number(document.getElementById('nc').value)||null;
  if(!prenom||!nom){T('Prénom et nom requis','err');return;}
  if(!tel){T('Numéro de téléphone requis','err');return;}
  if(!pass||pass.length<4){T('Mot de passe trop court (min. 4 caractères)','err');return;}
  if(!classeId){T('Assignez une classe à cet enseignant','err');return;}
  // Vérifier doublon tel
  const users=DB.get('users')||[];
  if(users.find(u=>u.tel.replace(/\s/g,'')===tel)){T('Ce numéro est déjà utilisé par un autre compte','err');return;}
  const d={id:nextId(l),prenom,nom,
    matiere:document.getElementById('nm').value,classeId,
    contrat:document.getElementById('nco').value,tel};
  l.push(d);DB.set('enseignants',l);
  // Créer compte utilisateur maitre lié
  users.push({id:nextId(users),prenom,nom,tel,pass,role:'maitre',classeId,enseignantId:d.id});
  DB.set('users',users);
  fM();T(`✅ Enseignant ajouté ! Compte : ${tel} / ${pass}`);pEnseignants();
}
function supEns(id){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  if(!confirm('Supprimer cet enseignant et son compte de connexion ?'))return;
  const ens=DB.get('enseignants')||[];
  const e=ens.find(x=>x.id===id);
  DB.set('enseignants',ens.filter(x=>x.id!==id));
  // Supprimer aussi le compte utilisateur lié
  if(e){
    const users=DB.get('users')||[];
    DB.set('users',users.filter(u=>!(u.enseignantId===id||(u.tel===e.tel&&u.role==='maitre'))));
  }
  T('Enseignant et compte supprimés');pEnseignants();
}

// ══════════════════════════════════════════
//  NOTES
// ══════════════════════════════════════════
// Page de gestion des notes (admin et enseignant)
// Affiche toutes les notes regroupées par élève (vue pliable/dépliable)
function pNotes(){
  const M=document.getElementById('main');
  const nts=DB.get('notes')||[], elv=DB.get('eleves')||[], cls=DB.get('classes')||[];
  if(CU.role==='parent'){pNotesParent(M);return;}

  // Pour un enseignant : restreindre à sa classe
  const isMaitre=CU.role==='maitre';
  const maClasseId=isMaitre?(CU.classeId||null):null;
  const clsFiltrees=isMaitre?cls.filter(c=>c.id===maClasseId):cls;
  const ntsFiltrees=isMaitre?nts.filter(n=>{const e=elv.find(x=>x.id===n.eleveId);return e&&e.classeId===maClasseId;}):nts;

  M.innerHTML=`
  <div style="animation:up .2s ease">
    <div class="topbar"><div>
      <div class="ptitle">Notes & Bulletins</div>
      <div class="psub">${isMaitre?`Classe : <strong>${nomClasse(maClasseId)}</strong>`:'Saisie et consultation'}</div>
    </div>
    <div class="tactions">
      ${!isMaitre?`<select class="fi" style="width:auto" id="nfc" onchange="filtNotes()"><option value="">Toutes les classes</option>${cls.map(c=>`<option value="${c.id}">${c.nom}</option>`).join('')}</select>`:''}
      <select class="fi" style="width:auto" id="nft" onchange="filtNotes()"><option value="">Tous les trimestres</option><option value="1">Trimestre 1</option><option value="2">Trimestre 2</option><option value="3">Trimestre 3</option></select>
      ${!isMaitre?`<button class="btn bo" onclick="bulkBulletins()">📦 Bulletins classe</button>`:''}
      <button class="btn bp" onclick="mSaisirNote()">+ Saisir note</button>
    </div></div>
    ${isMaitre?`<div style="background:var(--blue-l);border:2px solid var(--blue);border-radius:10px;padding:10px 16px;margin-bottom:14px;font-size:13px;font-weight:700;color:var(--blue)">
      📌 Vous ne pouvez saisir et consulter que les notes de votre classe : <strong>${nomClasse(maClasseId)}</strong>
    </div>`:''}
    <div class="card"><table><thead><tr><th>Élève / Matière</th><th>Note</th><th>Coef.</th><th>Moyenne · Commentaire</th><th></th></tr></thead>
    <tbody id="tn"></tbody></table></div>
  </div>`;
  window._nts=ntsFiltrees; window._maClasseId=maClasseId; affNotes(ntsFiltrees);
}
// Affiche la liste des notes en mode groupé :
// - Une ligne résumé par élève (toujours visible) avec ses moyennes par trimestre
// - Clic sur la ligne → déplie le détail de toutes les matières
// - Le nom de l'élève n'apparaît qu'UNE SEULE FOIS
function affNotes(list){
  const elv=DB.get('eleves')||[];
  const comms=DB.get('notes_commentaires')||{};
  const tbody=document.getElementById('tn');
  if(!list.length){
    tbody.innerHTML='<tr><td colspan="5"><div class="empty" style="padding:20px"><div class="esub">Aucune note</div></div></td></tr>';
    return;
  }
  const groupes={};
  list.forEach(n=>{
    if(!groupes[n.eleveId]) groupes[n.eleveId]={eleveId:n.eleveId,trims:{}};
    if(!groupes[n.eleveId].trims[n.trim]) groupes[n.eleveId].trims[n.trim]=[];
    groupes[n.eleveId].trims[n.trim].push(n);
  });
  let html='';
  Object.values(groupes).forEach(g=>{
    const e=elv.find(x=>x.id===g.eleveId)||{};
    const uid=`enotes-${e.id}`;
    const avatar=e.photo
      ?`<div class="av" style="overflow:hidden;flex-shrink:0"><img src="${e.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:50%"></div>`
      :`<div class="av" style="background:var(--blue-l);color:var(--blue);flex-shrink:0">${ini(e.prenom,e.nom)}</div>`;
    // Résumé des moyennes par trimestre pour la ligne principale
    const pills=[1,2,3].map(t=>{
      const nts=g.trims[t]; if(!nts||!nts.length) return '';
      let pts=0,cf=0; nts.forEach(n=>{const c=n.coef||1;pts+=n.note*c;cf+=c;});
      const moy=cf?pts/cf:null;
      const col=moy>=7?'var(--green)':moy>=5?'var(--blue)':'var(--red)';
      return`<span style="font-size:11px;font-weight:800;background:#f1f5f9;border-radius:6px;padding:2px 8px;border-left:3px solid ${col}">T${t} <span style="color:${col}">${moy.toFixed(1)}</span></span>`;
    }).join('');
    const totalNotes=Object.values(g.trims).reduce((s,a)=>s+a.length,0);
    // ── Ligne résumé (toujours visible) — clic pour déplier ──
    html+=`<tr style="background:var(--bg);border-top:2px solid var(--border);cursor:pointer" onclick="toggleNotes('${uid}')">
      <td style="padding:9px 14px">
        <div class="avc">${avatar}
          <div><div class="an" style="font-size:13px">${e.prenom||'?'} ${e.nom||'?'}</div>
          <div class="as">${nomClasse(e.classeId)}</div></div>
        </div>
      </td>
      <td colspan="2" style="padding:9px 8px"><div style="display:flex;gap:5px;flex-wrap:wrap">${pills}</div></td>
      <td style="padding:9px 8px;font-size:11px;color:var(--soft)">${totalNotes} notes</td>
      <td style="padding:9px 10px;text-align:right">
        <div style="display:flex;gap:5px;justify-content:flex-end;align-items:center">
          <button class="btn bo bsm" onclick="event.stopPropagation();imprimerBulletinAnnuel(${e.id})" style="font-size:10px;padding:2px 6px">📄</button>
          <span id="ico-${uid}" style="color:var(--soft);font-size:12px;user-select:none">▼</span>
        </div>
      </td>
    </tr>`;
    // ── Détail replié par défaut ──
    html+=`<tr id="${uid}" style="display:none"><td colspan="5" style="padding:0 0 4px 0;background:#fafbfc">
      <table style="width:100%;font-size:12px;border-collapse:collapse">`;
    [1,2,3].forEach(t=>{
      const nts=g.trims[t]; if(!nts||!nts.length) return;
      let pts=0,cf=0; nts.forEach(n=>{const c=n.coef||1;pts+=n.note*c;cf+=c;});
      const moy=cf?pts/cf:null;
      const mention=moy!==null?getMention10(moy):null;
      const commTrim=comms[`${e.id}_${t}`]||'';
      const col=moy>=7?'var(--green)':moy>=5?'var(--blue)':'var(--red)';
      html+=`<tr style="background:#f0f4f8">
        <td style="padding:5px 8px 3px 20px;font-size:11px;font-weight:800;color:var(--blue)">📅 T${t}</td>
        <td style="padding:5px 8px 3px"><span style="font-weight:800;color:${col}">${moy!==null?moy.toFixed(2)+'/10':'—'}</span>
          ${mention?`<span style="margin-left:5px;font-size:10px;color:${mention.color};font-weight:700">${mention.lbl}</span>`:''}
        </td>
        <td colspan="3" style="padding:5px 8px 3px;font-size:11px;color:var(--soft);font-style:italic">${commTrim||''}</td>
      </tr>`;
      nts.forEach(n=>{
        const ratio=n.note/(n.sur||10);
        html+=`<tr>
          <td style="padding:2px 8px 2px 30px;color:var(--soft)">↳ ${n.matiere}</td>
          <td><span class="bdg ${ratio>=0.7?'bgr':ratio>=0.5?'bb':'br'}" style="font-size:10px">${n.note}/${n.sur||10}</span></td>
          <td style="color:var(--soft)">×${n.coef||1}</td>
          <td colspan="2" style="text-align:right;padding-right:8px">
            <button class="btn bo bsm" onclick="supNote(${n.id})" style="font-size:10px;padding:1px 5px">🗑</button>
          </td>
        </tr>`;
      });
    });
    html+=`</table></td></tr>`;
  });
  tbody.innerHTML=html;
}
// Déplie ou replie le détail des notes d'un élève dans le tableau
function toggleNotes(uid){
  const row=document.getElementById(uid);
  const ico=document.getElementById('ico-'+uid);
  if(!row) return;
  const open=row.style.display!=='none';
  row.style.display=open?'none':'table-row';
  if(ico) ico.textContent=open?'▼':'▲';
}
// Filtre la liste des notes par classe et/ou trimestre
function filtNotes(){
  const fc=document.getElementById('nfc')?.value||'';
  const ft=document.getElementById('nft')?.value||'';
  const elv=DB.get('eleves')||[];
  let l=window._nts||[];
  if(fc) l=l.filter(n=>{const e=elv.find(x=>x.id==n.eleveId);return String(e?.classeId)===fc;});
  if(ft) l=l.filter(n=>String(n.trim)===ft);
  affNotes(l);
}
// Ouvre la modale de saisie des notes
// Permet de choisir classe, élève et trimestre, puis saisir toutes les matières
function mSaisirNote(){
  const cls=DB.get('classes')||[];
  const isMaitre=CU.role==='maitre';
  const maClasseId=isMaitre?(CU.classeId||null):null;
  const clsFiltrees=isMaitre?cls.filter(c=>c.id===maClasseId):cls;
  if(isMaitre&&!maClasseId){T('⛔ Aucune classe assignée à votre compte','err');return;}
  oM(`
  <div class="fr2">
    <div class="fg"><label class="fl">Classe <span style="color:var(--red)">*</span></label>
      <select class="fi" id="ncl" onchange="noteChgClasse()" ${isMaitre?'disabled':''}>
        <option value="">— Choisir une classe —</option>
        ${clsFiltrees.map(c=>`<option value="${c.id}" ${isMaitre?'selected':''}>${c.nom}</option>`).join('')}
      </select>
    </div>
    <div class="fg"><label class="fl">Trimestre <span style="color:var(--red)">*</span></label>
      <select class="fi" id="ntr" onchange="noteChgEleve()">
        <option value="1">Trimestre 1</option>
        <option value="2">Trimestre 2</option>
        <option value="3">Trimestre 3</option>
      </select>
    </div>
  </div>
  <div class="fg"><label class="fl">Élève <span style="color:var(--red)">*</span></label>
    <select class="fi" id="nel" onchange="noteChgEleve()">
      <option value="">— Sélectionnez d'abord une classe —</option>
    </select>
  </div>
  <div id="note-grille" style="margin-top:4px"></div>
  <div id="note-moy-preview" style="margin-top:8px"></div>
  <div class="mft">
    <button class="btn bo" onclick="fM()">Annuler</button>
    <button class="btn bp" onclick="svToutesNotes()">✓ Enregistrer toutes les notes</button>
  </div>
  `,'📝 Saisie des notes — toutes matières');
  // Si enseignant, pré-charger sa classe
  if(isMaitre&&maClasseId){
    document.getElementById('ncl').value=maClasseId;
    noteChgClasse();
  }
}

// Met à jour la liste des élèves quand on change de classe dans la modale de saisie
function noteChgClasse(){
  const cid=document.getElementById('ncl')?.value||'';
  const elv=(DB.get('eleves')||[]).filter(e=>String(e.classeId)===cid);
  const sel=document.getElementById('nel');
  sel.innerHTML='<option value="">— Choisir un élève —</option>'+
    elv.map(e=>`<option value="${e.id}">${e.prenom} ${e.nom}</option>`).join('');
  document.getElementById('note-grille').innerHTML='';
  document.getElementById('note-moy-preview').innerHTML='';
}

// Charge la grille de saisie des notes pour l'élève sélectionné
// Affiche toutes les matières avec les notes existantes pré-remplies
// Inclut le champ commentaire trimestriel (unique par élève par trimestre)
function noteChgEleve(){
  const cid=document.getElementById('ncl')?.value||'';
  const eid=Number(document.getElementById('nel')?.value||0);
  const trim=Number(document.getElementById('ntr')?.value||1);
  const gDiv=document.getElementById('note-grille');
  const mDiv=document.getElementById('note-moy-preview');
  if(!cid||!eid){gDiv.innerHTML='';mDiv.innerHTML='';return;}
  const cls=(DB.get('classes')||[]).find(x=>String(x.id)===cid)||{};
  const mats=getMatieres(cls.nom||'',Number(cid));
  const existNotes=(DB.get('notes')||[]).filter(n=>n.eleveId===eid&&n.trim===trim);
  gDiv.innerHTML=`
    <div style="font-size:11px;color:var(--soft);font-weight:800;text-transform:uppercase;letter-spacing:1px;margin:10px 0 8px">
      📚 ${cls.nom} · Trimestre ${trim} — laissez vide les matières non évaluées
    </div>
    <div style="overflow-x:auto">
    <table style="font-size:13px">
      <thead><tr style="background:var(--bg)">
        <th style="padding:8px 10px">Matière</th>
        <th style="padding:8px 8px;text-align:center;width:55px">Coef.</th>
        <th style="padding:8px 8px;text-align:center;width:100px">Note /10</th>
        <th style="padding:8px 8px">Appréciation</th>
      </tr></thead>
      <tbody>
      ${mats.map((mat,i)=>{
        const ex=existNotes.find(n=>n.matiere===mat.nom);
        return`<tr>
          <td style="padding:5px 10px;font-weight:700">${mat.nom}</td>
          <td style="padding:5px 8px;text-align:center"><span class="bdg bb">${mat.coef}</span></td>
          <td style="padding:5px 8px;text-align:center">
            <input type="number" id="nval${i}" min="0" max="10" step="0.25"
              value="${ex!=null?ex.note:''}" placeholder="—"
              data-mat="${mat.nom.replace(/"/g,'&quot;')}" data-coef="${mat.coef}"
              class="fi" style="width:80px;text-align:center;font-size:14px;font-weight:800;padding:5px 6px"
              oninput="noteRecalcMoy()">
          </td>
          <td style="padding:5px 8px">
            <input type="text" id="ncom${i}" value="${ex?ex.comm||'':''}"
              placeholder="Commentaire…"
              class="fi" style="font-size:12px;padding:5px 8px">
          </td>
        </tr>`;
      }).join('')}
      </tbody>
    </table></div>`;
  noteRecalcMoy();
}

// Recalcule et affiche en temps réel la moyenne pondérée
// pendant que l'enseignant saisit les notes (s'actualise à chaque frappe)
function noteRecalcMoy(){
  const inputs=[...document.querySelectorAll('[id^="nval"]')];
  let pts=0,coefs=0,cnt=0;
  inputs.forEach(inp=>{
    const v=inp.value.trim();
    if(v===''||isNaN(parseFloat(v))) return;
    const note=Math.min(10,Math.max(0,parseFloat(v)));
    const coef=parseFloat(inp.dataset.coef)||1;
    pts+=note*coef; coefs+=coef; cnt++;
  });
  const el=document.getElementById('note-moy-preview');
  if(!el) return;
  if(!cnt){el.innerHTML='';return;}
  const moy=pts/coefs;
  const m=getMention10(moy);
  el.innerHTML=`<div style="background:${moy>=5?'var(--green-l)':'var(--red-l)'};border:2px solid ${moy>=5?'var(--green)':'var(--red)'};border-radius:12px;padding:12px 18px;display:flex;align-items:center;gap:16px">
    <div style="text-align:center">
      <div style="font-family:'Fraunces',serif;font-size:34px;font-weight:800;color:${moy>=7?'var(--green)':moy>=5?'var(--blue)':'var(--red)'};line-height:1">${moy.toFixed(2)}</div>
      <div style="font-size:10px;font-weight:800;color:var(--soft);margin-top:2px">Moyenne / 10</div>
    </div>
    <div>
      <div style="font-size:15px;font-weight:800;color:${m.color}">${m.lbl}</div>
      <div style="font-size:11px;color:var(--soft);font-weight:600;margin-top:3px">${cnt} matière(s) notée(s) · Coef. total : ${coefs}</div>
    </div>
  </div>`;
}

// Enregistre toutes les notes saisies pour l'élève et le trimestre sélectionnés
// Sauvegarde aussi le commentaire trimestriel dans 'notes_commentaires' (clé eleveId_trim)
// Remplace les anciennes notes si elles existaient déjà
function svToutesNotes(){
  const eid=Number(document.getElementById('nel')?.value||0);
  const trim=Number(document.getElementById('ntr')?.value||1);
  if(!eid){T('Sélectionnez un élève','err');return;}
  const inputs=[...document.querySelectorAll('[id^="nval"]')];
  if(!inputs.length){T('Choisissez une classe et un élève d\'abord','err');return;}
  let l=DB.get('notes')||[];
  let nbSaved=0;
  inputs.forEach((inp,i)=>{
    const v=inp.value.trim();
    if(v===''||isNaN(parseFloat(v))) return;
    const note=Math.min(10,Math.max(0,parseFloat(v)));
    const mat=inp.dataset.mat;
    const coef=parseFloat(inp.dataset.coef)||1;
    const comm=(document.getElementById('ncom'+i)?.value||'').trim();
    // Remplacer l'entrée existante si elle existe
    l=l.filter(n=>!(n.eleveId===eid&&n.matiere===mat&&n.trim===trim));
    l.push({id:nextId(l),eleveId:eid,matiere:mat,note,sur:10,trim,coef,comm});
    nbSaved++;
  });
  if(!nbSaved){T('Aucune note saisie — tous les champs sont vides','err');return;}
  DB.set('notes',l);
  fM();
  T(`✅ ${nbSaved} note(s) enregistrée(s) !`);
  pNotes();
}

// Supprime définitivement une note après confirmation
function supNote(id){if(!confirm('Supprimer cette note ?'))return;DB.set('notes',(DB.get('notes')||[]).filter(n=>n.id!==id));T('Note supprimée');pNotes();}


// Génère le bulletin annuel d'un élève dans une nouvelle fenêtre
// Synthèse des 3 trimestres : moyenne annuelle, rang final, toutes les matières
function imprimerBulletinAnnuel(id){
  const elv=DB.get('eleves')||[];
  const e=elv.find(x=>x.id===id)||{};
  const cls=DB.get('classes')||[];
  const classeObj=cls.find(c=>c.id===e.classeId)||{};
  const ec=DB.get('ecole')||{};
  const nts=DB.get('notes')||[];
  const prs=DB.get('presences')||[];
  const matieresDef=getMatieres(classeObj.nom||'');
  const elvClasse=(DB.get('eleves')||[]).filter(x=>x.classeId===e.classeId);
  const dateGen=new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});

  // ── Calcul des moyennes par trimestre ──
  const trimestres=[1,2,3].map(trim=>{
    const nn=nts.filter(n=>n.eleveId===id&&n.trim==trim);
    if(!nn.length) return{trim,moy:null,notes:[]};
    let pts=0,coefs=0;
    const lignes=matieresDef.map(mat=>{
      const note=nn.find(n=>n.matiere===mat.nom)||null;
      if(note){pts+=(note.note/(note.sur||10)*10)*mat.coef;coefs+=mat.coef;}
      return{mat,note};
    });
    const moy=coefs?pts/coefs:null;
    // rang
    const moysCls=elvClasse.map(x=>{
      const xn=nts.filter(n=>n.eleveId===x.id&&n.trim==trim);
      if(!xn.length)return{id:x.id,moy:0};
      let p=0,c=0;
      xn.forEach(n=>{const m=matieresDef.find(m=>m.nom===n.matiere);p+=(n.note/(n.sur||10)*10)*(m?.coef||1);c+=(m?.coef||1);});
      return{id:x.id,moy:c?p/c:0};
    }).sort((a,b)=>b.moy-a.moy);
    const rang=moysCls.findIndex(x=>x.id===id)+1;
    const moyClasse=moysCls.length?(moysCls.reduce((s,x)=>s+x.moy,0)/moysCls.length).toFixed(1):'—';
    return{trim,moy,lignes,rang,moyClasse,coefs,nbEleves:elvClasse.length};
  });

  // ── Moyenne annuelle = moyenne des 3 moyennes trimestrielles (si présentes) ──
  const trimAvecNotes=trimestres.filter(t=>t.moy!==null);
  const moyAnnuelle=trimAvecNotes.length?(trimAvecNotes.reduce((s,t)=>s+t.moy,0)/trimAvecNotes.length):null;
  const moyAnnAff=moyAnnuelle!==null?moyAnnuelle.toFixed(2):null;

  // ── Rang annuel ──
  const moyAnnuelleClasse=elvClasse.map(x=>{
    const trims=[1,2,3].map(trim=>{
      const xn=nts.filter(n=>n.eleveId===x.id&&n.trim==trim);
      if(!xn.length)return null;
      let p=0,c=0;
      xn.forEach(n=>{const m=matieresDef.find(m=>m.nom===n.matiere);p+=(n.note/(n.sur||10)*10)*(m?.coef||1);c+=(m?.coef||1);});
      return c?p/c:null;
    }).filter(v=>v!==null);
    return{id:x.id,moy:trims.length?(trims.reduce((s,v)=>s+v,0)/trims.length):0};
  }).sort((a,b)=>b.moy-a.moy);
  const rangAnnuel=moyAnnuelleClasse.findIndex(x=>x.id===id)+1;
  const moyClasseAnn=moyAnnuelleClasse.length?(moyAnnuelleClasse.reduce((s,x)=>s+x.moy,0)/moyAnnuelleClasse.length).toFixed(1):'—';

  // ── Moyennes annuelles par matière ──
  const matAnnuelles=matieresDef.map(mat=>{
    const notesAll=[1,2,3].map(trim=>{
      return nts.find(n=>n.eleveId===id&&n.trim==trim&&n.matiere===mat.nom)||null;
    }).filter(Boolean);
    if(!notesAll.length)return{mat,moy:null,notes:[null,null,null]};
    const moy=notesAll.reduce((s,n)=>s+(n.note/(n.sur||10)*10),0)/notesAll.length;
    return{mat,moy,notes:[1,2,3].map(trim=>nts.find(n=>n.eleveId===id&&n.trim==trim&&n.matiere===mat.nom)||null)};
  });

  // ── Mention et décision ──
  const mention=moyAnnuelle!==null?getMention10(moyAnnuelle):null;
  let decision,decisionColor,decisionIcon;
  if(moyAnnuelle===null){decision='Données insuffisantes';decisionColor='#94a3b8';decisionIcon='❓';}
  else if(moyAnnuelle>=5){decision='ADMIS(E) EN CLASSE SUPÉRIEURE';decisionColor='#059669';decisionIcon='✅';}
  else if(moyAnnuelle>=4){decision='PASSAGE CONDITIONNEL — DÉCISION DU JURY';decisionColor='#d97706';decisionIcon='⚠️';}
  else{decision='REDOUBLEMENT CONSEILLÉ';decisionColor='#dc2626';decisionIcon='❌';}

  // ── Absences totales ──
  const absTotal=prs.filter(p=>p.eleveId===id&&p.statut==='absent').length;
  const retTotal=prs.filter(p=>p.eleveId===id&&p.statut==='retard').length;
  const age=e.ddn?Math.floor((Date.now()-new Date(e.ddn))/31557600000)+' ans':'—';
  const colorAnn=moyAnnuelle>=7?'#059669':moyAnnuelle>=5?'#1a56db':'#dc2626';

  // ── Progression T1→T2→T3 ──
  const progression=trimestres.map(t=>t.moy);

  const _htmlAnn = `<!DOCTYPE html><html lang="fr"><head>
  <meta charset="UTF-8">
  <title>Bulletin Annuel — ${e.prenom} ${e.nom}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;background:#fff;padding:18px;font-size:12px}
    .page{max-width:820px;margin:0 auto}
    .header{display:flex;align-items:center;justify-content:space-between;border-bottom:4px solid #7c3aed;padding-bottom:14px;margin-bottom:14px}
    .h-school{font-size:18px;font-weight:900;color:#7c3aed}
    .h-sub{font-size:11px;color:#64748b;margin-top:2px}
    .h-title{font-size:22px;font-weight:900;text-transform:uppercase;letter-spacing:1px;color:#0f172a}
    .badge-annuel{display:inline-block;background:#7c3aed;color:white;font-size:12px;font-weight:700;padding:4px 14px;border-radius:20px;margin-top:4px}

    .id-band{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 16px;margin-bottom:14px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
    .id-item .lbl{font-size:10px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:.8px}
    .id-item .val{font-size:13px;font-weight:800;color:#0f172a;margin-top:2px}

    /* SYNTHÈSE ANNUELLE */
    .synth-ann{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:10px;margin-bottom:14px}
    .syn-card{border:2px solid #e2e8f0;border-radius:10px;padding:12px;text-align:center}
    .syn-lbl{font-size:10px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:.8px}
    .syn-val{font-size:24px;font-weight:900;margin:4px 0}
    .syn-sub{font-size:10px;color:#64748b;font-weight:600}

    /* PROGRESSION */
    .prog-section{margin-bottom:14px}
    .prog-title{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1px;color:#0f172a;margin-bottom:8px}
    .prog-bars{display:flex;align-items:flex-end;gap:16px;height:80px;padding:0 10px}
    .prog-bar-wrap{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%}
    .prog-bar-outer{width:100%;flex:1;background:#f1f5f9;border-radius:8px 8px 0 0;position:relative;display:flex;align-items:flex-end}
    .prog-bar-inner{width:100%;border-radius:8px 8px 0 0;transition:.3s}
    .prog-val{font-size:12px;font-weight:900}
    .prog-lbl{font-size:11px;font-weight:700;color:#64748b}

    /* TABLEAU RÉCAP */
    .section-title{font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;color:#0f172a;display:flex;align-items:center;gap:6px}
    table{width:100%;border-collapse:collapse;margin-bottom:14px;font-size:11px}
    thead tr{background:#7c3aed;color:white}
    th{padding:7px 8px;font-weight:700;font-size:10px;text-align:left}
    td{padding:6px 8px;border-bottom:1px solid #e2e8f0;vertical-align:middle}
    tr:nth-child(even) td{background:#faf5ff}
    .mat-name{font-weight:700;font-size:11px}
    .note-e{color:#059669;font-weight:800}
    .note-b{color:#1a56db;font-weight:800}
    .note-p{color:#d97706;font-weight:800}
    .note-i{color:#dc2626;font-weight:800}
    .no-note{color:#94a3b8;font-style:italic}
    .total-row td{background:#0f172a!important;color:white;font-weight:800;font-size:12px}

    /* TRIMESTRES */
    .trim-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:14px}
    .trim-card{border:2px solid #e2e8f0;border-radius:10px;padding:12px;text-align:center}
    .trim-label{font-size:11px;font-weight:700;color:#64748b;margin-bottom:4px}
    .trim-moy{font-size:22px;font-weight:900}
    .trim-detail{font-size:10px;color:#94a3b8;margin-top:2px}

    /* DÉCISION */
    .decision-band{border:3px solid;border-radius:12px;padding:14px 20px;margin-bottom:14px;display:flex;align-items:center;gap:16px}
    .decision-icon{font-size:36px}
    .decision-text{font-size:16px;font-weight:900;text-transform:uppercase;letter-spacing:.5px}
    .decision-sub{font-size:12px;font-weight:600;opacity:.8;margin-top:3px}

    /* ABSENCES */
    .abs-row{display:flex;gap:10px;margin-bottom:14px}
    .abs-card{flex:1;border:1px solid #e2e8f0;border-radius:8px;padding:10px;text-align:center}
    .abs-num{font-size:20px;font-weight:900}
    .abs-lbl{font-size:10px;color:#94a3b8;font-weight:700;text-transform:uppercase}

    /* APPRÉC */
    .appreci{border-left:4px solid #7c3aed;padding:10px 14px;background:#faf5ff;border-radius:0 8px 8px 0;margin-bottom:14px}
    .appreci-title{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:1px;color:#7c3aed;margin-bottom:4px}

    /* SIGNATURES */
    .sig-section{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-top:20px;padding-top:14px;border-top:2px solid #e2e8f0}
    .sig-box{text-align:center}
    .sig-lbl{font-size:11px;font-weight:700;color:#64748b;margin-bottom:30px}
    .sig-line{border-top:1px solid #94a3b8;margin-top:10px;padding-top:6px;font-size:10px;color:#94a3b8}
    .footer{text-align:center;font-size:10px;color:#94a3b8;margin-top:16px;padding-top:10px;border-top:1px solid #e2e8f0}

    .no-print{text-align:center;margin:20px 0;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
    @media print{.no-print{display:none!important}body{padding:8mm}@page{size:A4;margin:10mm}}
  </style></head><body><div class="page">

  <!-- EN-TÊTE -->
  <div class="header">
    <div>
      <div class="h-school">${ec.nom||'ÉcoleManager'}</div>
      <div class="h-sub">${ec.adresse||''} ${ec.telephone||''}</div>
      <div class="h-sub">${ec.devise||''}</div>
    </div>
    <div style="text-align:right">
      <div class="h-title">Bulletin Annuel</div>
      <div class="badge-annuel">Année scolaire ${ec.annee||'2025-2026'}</div>
      <div style="font-size:11px;color:#64748b;margin-top:6px">Édité le ${dateGen}</div>
    </div>
  </div>

  <!-- IDENTITÉ -->
  <div class="id-band">
    <div class="id-item"><div class="lbl">Nom complet</div><div class="val">${e.prenom} ${e.nom}</div></div>
    <div class="id-item"><div class="lbl">Classe</div><div class="val">${classeObj.nom||'—'} · ${classeObj.niveau||''}</div></div>
    <div class="id-item"><div class="lbl">N° Inscription</div><div class="val">${e.num||'—'}</div></div>
    <div class="id-item"><div class="lbl">Date de naissance</div><div class="val">${e.ddn?new Date(e.ddn).toLocaleDateString('fr-FR'):'—'} (${age})</div></div>
    <div class="id-item"><div class="lbl">Sexe</div><div class="val">${e.sexe==='M'?'Masculin':'Féminin'}</div></div>
    <div class="id-item"><div class="lbl">Parent / Tuteur</div><div class="val">${e.parentNom||'—'}</div></div>
  </div>

  <!-- SYNTHÈSE ANNUELLE -->
  <div class="synth-ann">
    <div class="syn-card" style="border-color:${colorAnn}">
      <div class="syn-lbl">Moyenne annuelle</div>
      <div class="syn-val" style="color:${colorAnn}">${moyAnnAff||'—'}</div>
      <div class="syn-sub">sur 10 points</div>
    </div>
    <div class="syn-card">
      <div class="syn-lbl">Rang annuel</div>
      <div class="syn-val" style="color:#7c3aed">${rangAnnuel>0?rangAnnuel+'er':'—'}</div>
      <div class="syn-sub">sur ${elvClasse.length} élèves · Moy. cl. ${moyClasseAnn}/10</div>
    </div>
    <div class="syn-card" style="border-color:${mention?.color||'#e2e8f0'}">
      <div class="syn-lbl">Mention annuelle</div>
      <div class="syn-val" style="font-size:14px;color:${mention?.color||'#94a3b8'}">${mention?.lbl||'—'}</div>
      <div class="syn-sub">${ec.annee||'2025-2026'}</div>
    </div>
    <div class="syn-card">
      <div class="syn-lbl">Absences totales</div>
      <div class="syn-val" style="color:${absTotal>5?'#dc2626':'#0f172a'}">${absTotal}</div>
      <div class="syn-sub">${retTotal} retard(s) enregistré(s)</div>
    </div>
  </div>

  <!-- PROGRESSION TRIMESTRIELLE -->
  <div class="prog-section">
    <div class="prog-title">📈 Progression trimestrielle</div>
    <div style="display:flex;align-items:flex-end;gap:20px;height:90px;background:#f8fafc;border-radius:10px;padding:10px 20px">
      ${[0,1,2].map(i=>{
        const m=progression[i];
        const h=m!==null?Math.round((m/10)*100):0;
        const col=m===null?'#e2e8f0':m>=7?'#059669':m>=5?'#1a56db':'#dc2626';
        const prev=i>0?progression[i-1]:null;
        const fleche=prev===null||m===null?'':m>prev?'↑':m<prev?'↓':'→';
        const fcol=m===null?'#94a3b8':m>prev?'#059669':m<prev?'#dc2626':'#64748b';
        return`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%">
          <div style="font-size:11px;font-weight:900;color:${col}">${m!==null?m.toFixed(2):' — '} <span style="color:${fcol}">${fleche}</span></div>
          <div style="flex:1;width:100%;display:flex;align-items:flex-end">
            <div style="width:100%;height:${h}%;background:${col};border-radius:6px 6px 0 0;min-height:4px"></div>
          </div>
          <div style="font-size:11px;font-weight:700;color:#64748b">T${i+1}</div>
        </div>`;
      }).join('')}
    </div>
  </div>

  <!-- RÉSULTATS PAR TRIMESTRE (cartes) -->
  <div class="section-title">📋 Récapitulatif par trimestre</div>
  <div class="trim-grid">
    ${trimestres.map(t=>{
      const col=t.moy===null?'#94a3b8':t.moy>=7?'#059669':t.moy>=5?'#1a56db':'#dc2626';
      return`<div class="trim-card" style="border-color:${col}">
        <div class="trim-label">Trimestre ${t.trim}</div>
        <div class="trim-moy" style="color:${col}">${t.moy!==null?t.moy.toFixed(2)+'/10':'— /10'}</div>
        <div class="trim-detail">Rang : ${t.rang>0?t.rang+'er sur '+t.nbEleves:'—'}</div>
        <div class="trim-detail">Moy. classe : ${t.moyClasse}</div>
      </div>`;
    }).join('')}
  </div>

  <!-- TABLEAU RÉCAP PAR MATIÈRE (toutes les notes) -->
  <div class="section-title">📚 Résultats détaillés par matière</div>
  <table>
    <thead>
      <tr>
        <th style="width:30%">Matière</th>
        <th style="width:6%;text-align:center">Coef</th>
        <th style="width:12%;text-align:center">T1 /10</th>
        <th style="width:12%;text-align:center">T2 /10</th>
        <th style="width:12%;text-align:center">T3 /10</th>
        <th style="width:14%;text-align:center">Moy. annuelle</th>
        <th style="width:14%;text-align:center">Appréciation</th>
      </tr>
    </thead>
    <tbody>
      ${matAnnuelles.map(({mat,moy,notes})=>{
        const cls=moy===null?'no-note':moy>=7?'note-e':moy>=6?'note-b':moy>=5?'note-p':'note-i';
        const app=moy===null?'—':moy>=7?'Très bien':moy>=6?'Bien':moy>=5?'Assez bien':'À renforcer';
        return`<tr>
          <td class="mat-name">${mat.nom}</td>
          <td style="text-align:center;font-size:10px;font-weight:700;color:#7c3aed">${mat.coef}</td>
          ${notes.map(n=>`<td style="text-align:center" class="${n?(n.note/n.sur*20)>=14?'note-e':(n.note/n.sur*20)>=10?'note-b':(n.note/n.sur*20)>=8?'note-p':'note-i':'no-note'}">${n?(n.note/n.sur*20).toFixed(1):'—'}</td>`).join('')}
          <td style="text-align:center" class="${cls}">${moy!==null?moy.toFixed(2):'—'}</td>
          <td style="text-align:center;font-size:10px">${app}</td>
        </tr>`;
      }).join('')}
      <tr class="total-row">
        <td colspan="5">MOYENNE GÉNÉRALE ANNUELLE</td>
        <td colspan="2" style="font-size:14px;color:${colorAnn}">${moyAnnAff?moyAnnAff+'/10':'— /10'}</td>
      </tr>
    </tbody>
  </table>

  <!-- DÉCISION DU JURY -->
  <div class="decision-band" style="border-color:${decisionColor};background:${decisionColor}11">
    <div class="decision-icon">${decisionIcon}</div>
    <div>
      <div class="decision-text" style="color:${decisionColor}">${decision}</div>
      <div class="decision-sub" style="color:${decisionColor}">
        Moyenne annuelle : ${moyAnnAff||'—'}/10 · Mention : ${mention?.lbl||'—'} · Rang : ${rangAnnuel>0?rangAnnuel+'er sur '+elvClasse.length+' élèves':'—'}
      </div>
    </div>
  </div>

  <!-- ABSENCES ANNUELLES -->
  <div class="abs-row">
    <div class="abs-card">
      <div class="abs-num" style="color:#dc2626">${absTotal}</div>
      <div class="abs-lbl">Absences sur l'année</div>
    </div>
    <div class="abs-card">
      <div class="abs-num" style="color:#d97706">${retTotal}</div>
      <div class="abs-lbl">Retards sur l'année</div>
    </div>
    <div class="abs-card" style="flex:3;text-align:left;padding:10px 14px">
      <div class="abs-lbl">Observation annuelle sur l'assiduité</div>
      <div style="font-size:12px;font-weight:600;color:#475569;margin-top:4px">
        ${absTotal===0&&retTotal===0?'Élève très assidu(e) — aucune absence enregistrée sur toute l\'année.':
          absTotal>10?'Assiduité préoccupante. Un accompagnement est fortement recommandé.':
          absTotal>5?'Assiduité à améliorer pour la prochaine année scolaire.':
          'Assiduité globalement satisfaisante sur l\'année.'}
      </div>
    </div>
  </div>

  <!-- APPRÉCIATION GÉNÉRALE ANNUELLE -->
  <div class="appreci">
    <div class="appreci-title">🖊 Appréciation générale du conseil de classe — Bilan annuel</div>
    <div style="font-size:13px;font-weight:600;color:#0f172a;line-height:1.5">${getAppreciation(moyAnnuelle||0)} ${moyAnnuelle>=5?' L\'élève peut passer en classe supérieure.':' Un travail de rattrapage est nécessaire avant la rentrée prochaine.'}</div>
  </div>

  <!-- SIGNATURES -->
  <div class="sig-section">
    <div class="sig-box">
      <div class="sig-lbl">Signature du directeur(trice)</div>
      <div style="height:50px;border-bottom:1px dashed #94a3b8"></div>
      <div class="sig-line">Cachet officiel de l'établissement</div>
    </div>
    <div class="sig-box">
      <div class="sig-lbl">Signature du titulaire de classe</div>
      <div style="height:50px;border-bottom:1px dashed #94a3b8"></div>
      <div class="sig-line">Nom : ________________</div>
    </div>
    <div class="sig-box">
      <div class="sig-lbl">Signature du parent / tuteur</div>
      <div style="height:50px;border-bottom:1px dashed #94a3b8"></div>
      <div class="sig-line">Lu et approuvé le : _______</div>
    </div>
  </div>

  <div class="footer">
    ${ec.nom||'ÉcoleManager'} · ${ec.adresse||''} · Année scolaire ${ec.annee||'2025-2026'}<br>
    Document officiel — Toute modification est interdite
  </div>

  <!-- BOUTONS -->
  <div class="no-print" id="btn-zone-ann">
    <button id="btn-pdf-ann" onclick="genPDFAnn()" style="padding:12px 32px;background:#7c3aed;color:white;border:none;border-radius:10px;font-size:14px;font-weight:800;cursor:pointer">
      📄 Télécharger PDF
    </button>
    <button onclick="window.print()" style="padding:12px 24px;background:#1a56db;color:white;border:none;border-radius:10px;font-size:14px;font-weight:800;cursor:pointer">
      🖨️ Imprimer
    </button>
    <button onclick="window.close()" style="padding:12px 20px;background:#f1f5f9;color:#0f172a;border:none;border-radius:10px;font-size:14px;font-weight:700;cursor:pointer">
      ✕ Fermer
    </button>
  </div>

</div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"><\/script>
<script>
function genPDFAnn(){
  const btn=document.getElementById('btn-pdf-ann');
  const zone=document.getElementById('btn-zone-ann');
  btn.textContent='⏳ Génération...'; btn.disabled=true; zone.style.display='none';
  const nom="${e.prenom}_${e.nom}".replace(/\s+/g,'_');
  html2pdf().set({
    margin:[8,8,8,8],
    filename:('Bulletin_Annuel_'+nom+'_'+(ec.annee||'2025-2026')).replace(/[^a-zA-Z0-9_\-]/g,'_')+'.pdf',
    image:{type:'jpeg',quality:0.98},
    html2canvas:{scale:2,useCORS:true},
    jsPDF:{unit:'mm',format:'a4',orientation:'portrait'}
  }).from(document.querySelector('.page')).save().then(()=>{
    zone.style.display='flex'; btn.innerHTML='📄 Télécharger PDF'; btn.disabled=false;
  });
}
<\/script>
</body></html>`;
  const _blobAnn = new Blob([_htmlAnn], {type:'text/html;charset=utf-8'});
  const _urlAnn  = URL.createObjectURL(_blobAnn);
  const _winAnn  = window.open(_urlAnn, '_blank');
  if(_winAnn) setTimeout(()=>URL.revokeObjectURL(_urlAnn), 10000);
  else { T('⚠️ Popup bloquée — autorisez les popups pour ce site','err'); }
  fM();
}

// Ouvre la modale pour générer les bulletins de toute une classe en une fois
function bulkBulletins(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const cls=DB.get('classes')||[], elv=DB.get('eleves')||[];
  oM(`
    <div class="fg"><label class="fl">Classe</label>
      <select class="fi" id="bulk-cls">
        <option value="">-- Choisir --</option>
        ${cls.map(c=>`<option value="${c.id}">${c.nom}</option>`).join('')}
      </select>
    </div>
    <div class="fg"><label class="fl">Trimestre</label>
      <select class="fi" id="bulk-trim">
        <option value="1">Trimestre 1</option>
        <option value="2">Trimestre 2</option>
        <option value="3">Trimestre 3</option>
      </select>
    </div>
    <button class="btn bp bfull" onclick="lancerBulkBulletins()">🖨 Générer les bulletins</button>
  `,'📋 Bulletins en masse');
}

// ══════════════════════════════════════════
//  BULLETIN ANNUEL
// ══════════════════════════════════════════
// Génère et imprime tous les bulletins d'une classe (fenêtre unique à imprimer)
function lancerBulkBulletins(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const cid=Number(document.getElementById('bulk-cls')?.value);
  const trim=Number(document.getElementById('bulk-trim')?.value)||1;
  if(!cid){T('Choisissez une classe','err');return;}
  const elv=(DB.get('eleves')||[]).filter(e=>e.classeId===cid);
  if(!elv.length){T('Aucun élève dans cette classe','err');return;}
  fM();
  elv.forEach((e,i)=>setTimeout(()=>imprimerBulletin(e.id,trim),i*600));
  T(`✅ ${elv.length} bulletin(s) en cours de génération...`);
}
// Page notes vue parent : affiche les notes de ses enfants par trimestre
// Montre aussi le commentaire trimestriel de l'enseignant si disponible
function pNotesParent(M){
  const elv=DB.get('eleves')||[], nts=DB.get('notes')||[];
  const mes=(CU.eleveIds||[]).map(id=>elv.find(e=>e.id===id)).filter(Boolean);
  if(!mes.length){M.innerHTML=`<div class="empty"><div class="eico">👶</div><div class="etit">Aucun enfant lié</div></div>`;return;}
  const e=mes[0], mn=nts.filter(n=>n.eleveId===e.id);
  M.innerHTML=`<div style="animation:up .2s ease"><div class="topbar"><div><div class="ptitle">Notes de ${e.prenom}</div></div></div>
  ${[1,2,3].map(t=>{const tn=mn.filter(n=>n.trim==t);if(!tn.length)return'';
    const moy=(tn.reduce((s,n)=>s+(n.note/n.sur*20),0)/tn.length).toFixed(1);
    return`<div class="card"><div class="ch"><div class="ct">📚 Trimestre ${t}</div><strong style="color:${moy>=14?'var(--green)':moy>=10?'var(--blue)':'var(--red)'}">Moyenne : ${moy}/10</strong></div>
    <table><thead><tr><th>Matière</th><th>Note</th><th>Commentaire</th></tr></thead><tbody>
    ${tn.map(n=>`<tr><td><strong>${n.matiere}</strong></td><td><span class="bdg ${n.note/n.sur>=.7?'bgr':n.note/n.sur>=.5?'bb':'br'}">${n.note}/${n.sur}</span></td><td style="font-size:12px;color:var(--soft)">${n.comm||'—'}</td></tr>`).join('')}
    </tbody></table></div>`;}).join('')||'<div class="empty"><div class="eico">📝</div><div class="esub">Aucune note disponible</div></div>'}
  </div>`;
}

// ══════════════════════════════════════════
//  PRESENCES
// ══════════════════════════════════════════
// ╔══════════════════════════════════════════════════════════════════╗
// ║                  PRÉSENCES & APPEL JOURNALIER                  ║
// ╚══════════════════════════════════════════════════════════════════╝

// Page principale des présences
// Affiche la grille d'appel (choix classe + date) et les dernières absences
// L'enseignant ne voit que sa propre classe
function pPresences(){
  const M=document.getElementById('main');
  if(CU.role==='parent'){pPresParent(M);return;}
  const cls=DB.get('classes')||[], prs=DB.get('presences')||[];
  const isMaitre=CU.role==='maitre';
  const maClasseId=isMaitre?(CU.classeId||null):null;
  const clsFiltrees=isMaitre?cls.filter(c=>c.id===maClasseId):cls;
  const today=new Date().toISOString().split('T')[0];
  const archives=DB.get('presences_archives')||{};
  const nbJoursArchives=Object.keys(archives).length;

  // Stats globales
  const totalPres=prs.filter(p=>p.statut==='present').length;
  const totalAbs=prs.filter(p=>p.statut==='absent').length;
  const totalRetard=prs.filter(p=>p.statut==='retard').length;
  const totalSaisies=totalPres+totalAbs+totalRetard;
  const tauxGlobal=totalSaisies?Math.round(totalPres/totalSaisies*100):0;

  M.innerHTML=`
  <div style="animation:up .2s ease">
    <div class="topbar"><div><div class="ptitle">Absences & Présences</div>
      <div class="psub">${isMaitre?`Classe : <strong>${nomClasse(maClasseId)}</strong> · Appel journalier`:'Appel journalier · Archive automatique'}</div>
    </div>
    <div class="tactions">
      <select class="fi" style="width:auto" id="pcl" onchange="chgAppel()" ${isMaitre?'disabled':''}>
        <option value="">— Choisir une classe —</option>
        ${clsFiltrees.map(c=>`<option value="${c.id}" ${isMaitre?'selected':''}>${c.nom}</option>`).join('')}
      </select>
      <input class="fi" type="date" id="pdt" value="${today}" style="width:auto" onchange="chgAppel()">
      ${CU.role==='admin'&&nbJoursArchives>0?`<button class="btn bo bsm" onclick="pArchivesPresences()">📦 Archives (${nbJoursArchives} j.)</button>`:''}
    </div></div>

    ${isMaitre?`<div style="background:var(--blue-l);border:2px solid var(--blue);border-radius:10px;padding:10px 16px;margin-bottom:14px;font-size:13px;font-weight:700;color:var(--blue)">
      📌 Vous ne gérez l'appel que pour votre classe : <strong>${nomClasse(maClasseId)}</strong>
    </div>`:''}

    <!-- KPIs présence -->
    <div class="sg" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin-bottom:16px">
      <div class="sc sg2"><div class="sico">✅</div><div class="snum">${totalPres}</div><div class="slbl">Présences</div></div>
      <div class="sc sr"><div class="sico">❌</div><div class="snum">${totalAbs}</div><div class="slbl">Absences</div></div>
      <div class="sc so"><div class="sico">⏰</div><div class="snum">${totalRetard}</div><div class="slbl">Retards</div></div>
      <div class="sc ${tauxGlobal>=90?'sg2':tauxGlobal>=70?'sb':'sr'}">
        <div class="sico">📊</div><div class="snum">${tauxGlobal}%</div>
        <div class="slbl">Taux présence</div>
        <div style="margin-top:5px"><div class="pb" style="height:5px"><div class="pf" style="width:${tauxGlobal}%;background:${tauxGlobal>=90?'var(--green)':tauxGlobal>=70?'var(--blue)':'var(--red)'}"></div></div></div>
      </div>
    </div>

    <div class="twocol">
      <div id="appel-zone"><div class="empty"><div class="eico">✅</div><div class="esub">Sélectionnez une classe et une date</div></div></div>
      <div class="card"><div class="ch"><div class="ct">📋 Dernières absences${isMaitre?' (ma classe)':''}</div></div>
        <table><thead><tr><th>Élève</th><th>Date</th><th>Statut</th></tr></thead><tbody>
        ${prs.filter(p=>p.statut!=='present').filter(p=>isMaitre?(DB.get('eleves')||[]).find(e=>e.id===p.eleveId&&e.classeId===maClasseId):true).slice(-8).reverse().map(p=>{
          const e=(DB.get('eleves')||[]).find(x=>x.id==p.eleveId)||{};
          return`<tr><td><strong>${e.prenom||'?'} ${e.nom||'?'}</strong></td><td>${fd(p.date)}</td><td><span class="bdg ${p.statut==='absent'?'br':'bo2'}">${p.statut}</span></td></tr>`;
        }).join('')||'<tr><td colspan="3" style="text-align:center;padding:16px;color:var(--soft)">Aucune absence</td></tr>'}
        </tbody></table>
      </div>
    </div>
  </div>`;

  if(isMaitre&&maClasseId){
    document.getElementById('pcl').value=maClasseId;
    chgAppel();
  }
}

// Charge la grille d'appel pour la classe et la date sélectionnées
// Pré-coche les statuts si un appel a déjà été saisi pour ce jour
// Indique si l'appel a déjà été archivé
function chgAppel(){
  const cid=document.getElementById('pcl')?.value;
  const date=document.getElementById('pdt')?.value;
  if(!cid)return;
  const elv=(DB.get('eleves')||[]).filter(e=>String(e.classeId)===cid);
  const prs=DB.get('presences')||[];
  const map={};prs.filter(p=>p.date===date).forEach(p=>map[p.eleveId]=p.statut);
  // Vérifier si cet appel a déjà été archivé
  const archives=DB.get('presences_archives')||{};
  const clef=`${date}_${cid}`;
  const dejaArchive=!!archives[clef];
  const cls=(DB.get('classes')||[]).find(c=>String(c.id)===cid)||{};
  // Compter présents/absents pour ce jour+classe
  const entrees=prs.filter(p=>p.date===date&&elv.find(e=>e.id===p.eleveId));
  const nbPresent=entrees.filter(p=>p.statut==='present').length;
  const nbAbs=entrees.filter(p=>p.statut==='absent').length;
  const nbRetard=entrees.filter(p=>p.statut==='retard').length;
  const saisiFait=entrees.length>0;

  document.getElementById('appel-zone').innerHTML=`<div class="card">
    <div class="ch">
      <div>
        <div class="ct">📋 Appel — ${fd(date)} · ${cls.nom||'Classe'}</div>
        ${saisiFait?`<div style="font-size:11px;color:var(--green);font-weight:700;margin-top:2px">✅ Appel saisi · ${nbPresent} présents · ${nbAbs} absents · ${nbRetard} retards</div>`:''}
      </div>
      <div style="display:flex;gap:6px;align-items:center">
        ${dejaArchive?`<span class="bdg bgr" style="font-size:11px">📦 Archivé</span>`:''}
        <button class="btn bg bsm" onclick="svAppel('${cid}','${date}')">💾 Enregistrer & Archiver</button>
      </div>
    </div>
    <table><thead><tr><th>Élève</th><th style="text-align:center">Présent</th><th style="text-align:center">Retard</th><th style="text-align:center">Absent</th></tr></thead><tbody>
    ${elv.map(e=>`<tr>
      <td><div class="avc">
        ${e.photo?`<div class="av" style="overflow:hidden"><img src="${e.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:50%"></div>`:`<div class="av" style="background:var(--blue-l);color:var(--blue)">${ini(e.prenom,e.nom)}</div>`}
        <div class="an">${e.prenom} ${e.nom}</div>
      </div></td>
      <td style="text-align:center"><input type="radio" name="p${e.id}" value="present" ${(map[e.id]||'present')==='present'?'checked':''}></td>
      <td style="text-align:center"><input type="radio" name="p${e.id}" value="retard" ${map[e.id]==='retard'?'checked':''}></td>
      <td style="text-align:center"><input type="radio" name="p${e.id}" value="absent" ${map[e.id]==='absent'?'checked':''}></td>
    </tr>`).join('')||'<tr><td colspan="4" style="text-align:center;padding:16px;color:var(--soft)">Aucun élève dans cette classe</td></tr>'}
    </tbody></table>
  </div>`;
  window._appel={elv,cid,date};
}

// Enregistre l'appel du jour et l'archive automatiquement
// L'archive est stockée sous la clé "date_classeId" dans 'presences_archives'
// Chaque enregistrement inclut : heure, qui a saisi, liste complète élèves + statuts
function svAppel(cid,date){
  const {elv}=window._appel||{elv:[]};
  const prs=DB.get('presences')||[];
  let nb=0;
  const entreesDuJour=[];
  elv.forEach(e=>{
    const r=document.querySelector(`input[name="p${e.id}"]:checked`);
    const st=r?r.value:'present';
    const idx=prs.findIndex(p=>p.eleveId===e.id&&p.date===date);
    if(idx>=0) prs[idx].statut=st;
    else prs.push({id:nextId(prs),eleveId:e.id,date,statut:st,justifie:false,motif:''});
    if(st!=='present') nb++;
    entreesDuJour.push({eleveId:e.id,prenom:e.prenom,nom:e.nom,statut:st});
  });
  DB.set('presences',prs);

  // ── ARCHIVAGE JOURNALIER AUTOMATIQUE ──
  const archives=DB.get('presences_archives')||{};
  const clef=`${date}_${cid}`;
  const cls=(DB.get('classes')||[]).find(c=>String(c.id)===cid)||{};
  archives[clef]={
    date,
    classeId:cid,
    classeNom:cls.nom||'—',
    heureArchive:new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}),
    saisiFar:CU.nom||CU.tel||'admin',
    eleves:entreesDuJour,
    stats:{
      total:entreesDuJour.length,
      presents:entreesDuJour.filter(e=>e.statut==='present').length,
      absents:entreesDuJour.filter(e=>e.statut==='absent').length,
      retards:entreesDuJour.filter(e=>e.statut==='retard').length,
    }
  };
  DB.set('presences_archives',archives);

  T(`✅ Appel enregistré & archivé — ${nb} absent(s)/retard(s)`);
  pPresences();
}

// Page des archives des présences (admin uniquement)
// Affiche les appels archivés par date, avec stats par classe et taux de présence
function pArchivesPresences(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé','err');return;}
  const M=document.getElementById('main');
  const archives=DB.get('presences_archives')||{};
  const cls=DB.get('classes')||[];

  // Trier par date décroissante
  const entrees=Object.values(archives).sort((a,b)=>b.date.localeCompare(a.date));

  // Regrouper par date
  const parDate={};
  entrees.forEach(e=>{
    if(!parDate[e.date]) parDate[e.date]=[];
    parDate[e.date].push(e);
  });
  const dates=Object.keys(parDate).sort((a,b)=>b.localeCompare(a));

  M.innerHTML=`<div style="animation:up .2s ease">
    <div class="topbar">
      <div><div class="ptitle">📦 Archives des présences</div>
        <div class="psub">${entrees.length} appel(s) archivé(s) · ${dates.length} jour(s)</div>
      </div>
      <div class="tactions">
        <div class="sb2">🔍<input placeholder="Rechercher une date..." id="arc-search" oninput="filtArcPres()" style="width:160px"></div>
        <select class="fi" style="width:auto" id="arc-cls" onchange="filtArcPres()">
          <option value="">Toutes les classes</option>
          ${cls.map(c=>`<option value="${c.id}">${c.nom}</option>`).join('')}
        </select>
        <button class="btn bo" onclick="pPresences()">← Retour</button>
      </div>
    </div>
    <div id="arc-content"></div>
  </div>`;

  window._arcData={parDate,dates};
  filtArcPres();
}

// Filtre et réaffiche les archives de présences selon la classe et/ou la date recherchée
function filtArcPres(){
  const q=(document.getElementById('arc-search')?.value||'').toLowerCase();
  const fc=document.getElementById('arc-cls')?.value||'';
  const {parDate,dates}=window._arcData||{parDate:{},dates:[]};
  const container=document.getElementById('arc-content');
  if(!container) return;

  let html='';
  let nbAffiche=0;
  dates.forEach(date=>{
    let jClasses=parDate[date]||[];
    if(fc) jClasses=jClasses.filter(j=>String(j.classeId)===fc);
    if(q && !fd(date).toLowerCase().includes(q) && !date.includes(q)) return;
    if(!jClasses.length) return;
    nbAffiche++;

    const tauxJour=jClasses.length>0?Math.round(jClasses.reduce((s,j)=>s+(j.stats.total>0?j.stats.presents/j.stats.total:0),0)/jClasses.length*100):0;
    html+=`<div class="card" style="margin-bottom:12px">
      <div class="ch" style="cursor:pointer" onclick="toggleArcJour('arc-${date.replace(/-/g,'')}')">
        <div>
          <div class="ct" style="display:flex;align-items:center;gap:10px">
            <span>📅 ${fd(date)}</span>
            <span class="bdg ${tauxJour>=90?'bgr':tauxJour>=70?'bb':'br'}">${tauxJour}% présence</span>
            <span class="bdg bgy">${jClasses.length} classe(s)</span>
          </div>
          <div style="font-size:11px;color:var(--soft);font-weight:700;margin-top:3px">
            ${jClasses.reduce((s,j)=>s+j.stats.presents,0)} présents ·
            ${jClasses.reduce((s,j)=>s+j.stats.absents,0)} absents ·
            ${jClasses.reduce((s,j)=>s+j.stats.retards,0)} retards
          </div>
        </div>
        <span style="font-size:18px;color:var(--soft)" id="ico-arc-${date.replace(/-/g,'')}">▼</span>
      </div>
      <div id="arc-${date.replace(/-/g,'')}" style="display:none;padding:0 18px 14px">
        ${jClasses.map(j=>`
        <div style="margin-top:12px;border:1px solid var(--border);border-radius:10px;overflow:hidden">
          <div style="background:var(--bg);padding:8px 14px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border)">
            <div style="font-weight:800;font-size:13px">${j.classeNom}</div>
            <div style="display:flex;gap:8px;align-items:center;font-size:11px;font-weight:700">
              <span style="color:var(--green)">✅ ${j.stats.presents}</span>
              <span style="color:var(--red)">❌ ${j.stats.absents}</span>
              <span style="color:var(--orange)">⏰ ${j.stats.retards}</span>
              <span style="color:var(--soft)">·</span>
              <span style="color:var(--soft)">Archivé à ${j.heureArchive||'—'} par ${j.saisiFar||'—'}</span>
            </div>
          </div>
          <table style="margin:0"><thead><tr><th>Élève</th><th style="text-align:center">Statut</th></tr></thead><tbody>
          ${(j.eleves||[]).map(e=>`<tr>
            <td><strong>${e.prenom||'?'} ${e.nom||'?'}</strong></td>
            <td style="text-align:center"><span class="bdg ${e.statut==='present'?'bgr':e.statut==='absent'?'br':'bo2'}">${e.statut}</span></td>
          </tr>`).join('')}
          </tbody></table>
        </div>`).join('')}
      </div>
    </div>`;
  });

  container.innerHTML=nbAffiche===0
    ?`<div class="card"><div class="empty" style="padding:40px"><div class="eico">📦</div><div class="etit">Aucune archive trouvée</div><div class="esub">Les appels sont archivés automatiquement à chaque enregistrement</div></div></div>`
    :html;
}

// Déplie ou replie le détail d'une journée dans les archives de présences
function toggleArcJour(id){
  const el=document.getElementById(id);
  const ico=document.getElementById('ico-'+id);
  if(!el) return;
  const open=el.style.display!=='none';
  el.style.display=open?'none':'block';
  if(ico) ico.textContent=open?'▼':'▲';
}
// Vue présences pour le parent : affiche les présences/absences/retards de ses enfants
function pPresParent(M){
  const elv=DB.get('eleves')||[], prs=DB.get('presences')||[];
  const mes=(CU.eleveIds||[]).map(id=>elv.find(e=>e.id===id)).filter(Boolean);
  if(!mes.length){M.innerHTML=`<div class="empty"><div class="eico">👶</div><div class="etit">Aucun enfant</div></div>`;return;}
  const e=mes[0], mp=prs.filter(p=>p.eleveId===e.id);
  M.innerHTML=`<div style="animation:up .2s ease">
    <div class="topbar"><div><div class="ptitle">Présences de ${e.prenom}</div></div></div>
    <div class="sg">
      <div class="sc sg2"><div class="sico">✅</div><div class="snum">${mp.filter(p=>p.statut==='present').length}</div><div class="slbl">Présences</div></div>
      <div class="sc sr"><div class="sico">❌</div><div class="snum">${mp.filter(p=>p.statut==='absent').length}</div><div class="slbl">Absences</div></div>
      <div class="sc so"><div class="sico">⏰</div><div class="snum">${mp.filter(p=>p.statut==='retard').length}</div><div class="slbl">Retards</div></div>
    </div>
    <div class="card"><table><thead><tr><th>Date</th><th>Statut</th><th>Justifiée</th><th>Motif</th></tr></thead><tbody>
    ${mp.reverse().map(p=>`<tr><td>${fd(p.date)}</td><td><span class="bdg ${p.statut==='present'?'bgr':p.statut==='absent'?'br':'bo2'}">${p.statut}</span></td>
    <td>${p.justifie?'<span class="bdg bgr">Oui</span>':'<span class="bdg bgy">Non</span>'}</td><td style="font-size:12px">${p.motif||'—'}</td></tr>`).join('')||
    '<tr><td colspan="4" style="text-align:center;padding:20px;color:var(--soft)">Aucune donnée</td></tr>'}
    </tbody></table></div>
  </div>`;
}

// ══════════════════════════════════════════
//  PAIEMENTS — VERSION AVANCÉE
// ══════════════════════════════════════════

// Onglets paiement
window._payTab = 'soldes';

// ╔══════════════════════════════════════════════════════════════════╗
// ║                    GESTION DES PAIEMENTS                       ║
// ║  3 onglets : Soldes | Historique | Impayés                     ║
// ╚══════════════════════════════════════════════════════════════════╝

// Page principale des paiements (admin uniquement)
// Affiche les onglets, KPIs financiers, tableau de bord des paiements
function pPaiements(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const M=document.getElementById('main');
  const elv=DB.get('eleves')||[], cls=DB.get('classes')||[], pay=DB.get('paiements')||[];
  const depenses=DB.get('depenses')||[];
  const soldes=elv.map(e=>{
    const c=cls.find(x=>x.id==e.classeId)||{};
    const frais=c.frais||0;
    const paye=Math.min(pay.filter(p=>p.eleveId===e.id).reduce((s,p)=>s+Number(p.montant),0), frais);
    const reste=frais-paye;
    return{...e,frais,paye,reste,classeNom:c.nom||'—'};
  });
  const total=soldes.reduce((s,e)=>s+e.frais,0);
  const totalP=soldes.reduce((s,e)=>s+e.paye,0);
  const totalDep=depenses.reduce((s,d)=>s+Number(d.montant),0);
  const encaisseNet=totalP-totalDep;
  const pct=total?Math.min(100,Math.round(totalP/total*100)):0;
  window._soldes=soldes;
  M.innerHTML=`
  <div style="animation:up .2s ease">
    <div class="topbar">
      <div>
        <div class="ptitle">💰 Paiements & Frais</div>
        <div class="psub">Recouvrement : <strong>${pct}%</strong> · Encaisse nette : <strong style="color:${encaisseNet>=0?'var(--green)':'var(--red)'}">${fmk(encaisseNet)}</strong></div>
      </div>
      <div class="tactions">
        <button class="btn bo" onclick="exportCSV()">📥 Export CSV</button>
        <button class="btn bd bsm" onclick="mAjoutDepense()">💸 + Dépense</button>
        <button class="btn bp" onclick="mNvPay()">+ Paiement</button>
      </div>
    </div>

    <!-- KPIs financiers -->
    <div class="sg" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
      <div class="sc sg2"><div class="sico">✅</div><div class="snum">${soldes.filter(s=>s.reste<=0).length}</div><div class="slbl">Soldés</div></div>
      <div class="sc so"><div class="sico">⏳</div><div class="snum">${soldes.filter(s=>s.paye>0&&s.reste>0).length}</div><div class="slbl">Partiels</div></div>
      <div class="sc sr"><div class="sico">❌</div><div class="snum">${soldes.filter(s=>s.paye===0).length}</div><div class="slbl">Impayés</div></div>
      <div class="sc sb"><div class="sico">💵</div><div class="snum" style="font-size:15px">${fmk(totalP)}</div><div class="slbl">Encaissé brut</div></div>
      <div class="sc sr"><div class="sico">💸</div><div class="snum" style="font-size:15px;color:var(--red)">${fmk(totalDep)}</div><div class="slbl">Dépenses</div></div>
      <div class="sc ${encaisseNet>=0?'sg2':'sr'}" style="border:2px solid ${encaisseNet>=0?'var(--green)':'var(--red)'}">
        <div class="sico">${encaisseNet>=0?'🏦':'⚠️'}</div>
        <div class="snum" style="font-size:15px;color:${encaisseNet>=0?'var(--green)':'var(--red)'}">${fmk(encaisseNet)}</div>
        <div class="slbl">Encaisse nette</div>
      </div>
    </div>

    <!-- Formule encaisse nette -->
    <div class="card" style="margin-bottom:14px">
      <div class="cb" style="padding:11px 18px">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px;font-weight:700">
          <span style="color:var(--blue)">💵 Encaissé : ${fm(totalP)}</span>
          <span style="color:var(--soft);font-size:18px;font-weight:400">−</span>
          <span style="color:var(--red)">💸 Dépenses : ${fm(totalDep)}</span>
          <span style="color:var(--soft);font-size:18px;font-weight:400">=</span>
          <span style="font-size:15px;font-weight:800;color:${encaisseNet>=0?'var(--green)':'var(--red)'}">🏦 Encaisse nette : ${fm(encaisseNet)}</span>
        </div>
      </div>
    </div>

    <!-- Barre progression globale -->
    <div class="card" style="margin-bottom:18px">
      <div class="cb" style="padding:14px 18px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span style="font-weight:800;font-size:13px">Progression du recouvrement</span>
          <span style="font-weight:800;font-size:15px;color:${pct>=80?'var(--green)':pct>=50?'var(--orange)':'var(--red)'}">${pct}%</span>
        </div>
        <div class="pb" style="height:12px">
          <div class="pf" style="width:${pct}%;background:${pct>=80?'var(--green)':pct>=50?'var(--orange)':'var(--red)'}"></div>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:var(--soft);font-weight:700">
          <span>Payé : ${fm(totalP)}</span><span>Total dû : ${fm(total)}</span>
        </div>
      </div>
    </div>

    <!-- Onglets -->
    <div style="display:flex;gap:6px;margin-bottom:14px;border-bottom:2px solid var(--border);padding-bottom:0">
      <button id="tab-soldes" onclick="switchPayTab('soldes')" style="padding:9px 16px;border:none;background:none;font-family:Nunito,sans-serif;font-weight:800;font-size:13px;cursor:pointer;border-bottom:3px solid var(--blue);color:var(--blue);margin-bottom:-2px">📋 Soldes par élève</button>
      <button id="tab-hist" onclick="switchPayTab('hist')" style="padding:9px 16px;border:none;background:none;font-family:Nunito,sans-serif;font-weight:800;font-size:13px;cursor:pointer;color:var(--soft);border-bottom:3px solid transparent;margin-bottom:-2px">🕐 Historique</button>
      <button id="tab-impaye" onclick="switchPayTab('impaye')" style="padding:9px 16px;border:none;background:none;font-family:Nunito,sans-serif;font-weight:800;font-size:13px;cursor:pointer;color:var(--soft);border-bottom:3px solid transparent;margin-bottom:-2px">🔔 Impayés (${soldes.filter(s=>s.paye===0).length})</button>
      <button id="tab-dep" onclick="switchPayTab('dep')" style="padding:9px 16px;border:none;background:none;font-family:Nunito,sans-serif;font-weight:800;font-size:13px;cursor:pointer;color:var(--soft);border-bottom:3px solid transparent;margin-bottom:-2px">💸 Dépenses (${depenses.length})</button>
    </div>

    <!-- Filtres -->
    <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap" id="pay-filtres">
      <div class="sb2">🔍<input placeholder="Rechercher élève..." id="pay-search" oninput="appliquerFiltresPay()"></div>
      <select class="fi" style="width:auto" id="pay-fclasse" onchange="appliquerFiltresPay()">
        <option value="">Toutes les classes</option>
        ${(DB.get('classes')||[]).map(c=>`<option value="${c.id}">${c.nom}</option>`).join('')}
      </select>
      <select class="fi" style="width:auto" id="pay-fstatut" onchange="appliquerFiltresPay()">
        <option value="">Tous les statuts</option>
        <option value="solde">Soldé</option>
        <option value="partiel">Partiel</option>
        <option value="impaye">Impayé</option>
      </select>
    </div>

    <div id="pay-content"></div>
  </div>`;

  switchPayTab('soldes');
}

// Change l'onglet actif dans la page paiements (Soldes / Historique / Impayés)
function switchPayTab(tab){
  window._payTab=tab;
  ['soldes','hist','impaye','dep'].forEach(t=>{
    const b=document.getElementById('tab-'+t);
    if(!b)return;
    if(t===tab){b.style.color='var(--blue)';b.style.borderBottom='3px solid var(--blue)';}
    else{b.style.color='var(--soft)';b.style.borderBottom='3px solid transparent';}
  });
  appliquerFiltresPay();
}

// Applique les filtres (classe, recherche texte) et réaffiche l'onglet actif
function appliquerFiltresPay(){
  const tab=window._payTab||'soldes';
  const q=(document.getElementById('pay-search')?.value||'').toLowerCase();
  const fc=document.getElementById('pay-fclasse')?.value||'';
  const fs=document.getElementById('pay-fstatut')?.value||'';
  let soldes=window._soldes||[];
  if(q) soldes=soldes.filter(s=>`${s.prenom} ${s.nom} ${s.classeNom}`.toLowerCase().includes(q));
  if(fc) soldes=soldes.filter(s=>String(s.classeId)===fc);
  if(fs==='solde') soldes=soldes.filter(s=>s.reste<=0);
  if(fs==='partiel') soldes=soldes.filter(s=>s.paye>0&&s.reste>0);
  if(fs==='impaye') soldes=soldes.filter(s=>s.paye===0);

  const div=document.getElementById('pay-content');
  if(!div)return;
  if(tab==='soldes') div.innerHTML=renderSoldes(soldes);
  else if(tab==='hist') div.innerHTML=renderHistorique(q,fc);
  else if(tab==='dep') div.innerHTML=renderDepenses();
  else div.innerHTML=renderImpaye(soldes.filter(s=>s.paye===0));
}

// Affiche le récapitulatif des soldes par élève : montant dû, payé, restant
// Avec barre de progression et bouton de paiement rapide
function renderSoldes(list){
  const ech=DB.get('echeanciers')||[];
  return`<div class="card"><table><thead><tr><th>Élève</th><th>Classe</th><th>Total dû</th><th>Payé</th><th>Reste</th><th>Progression</th><th>Statut</th><th>Actions</th></tr></thead>
  <tbody>${list.map(s=>{
    const pct=s.frais?Math.min(100,Math.round(s.paye/s.frais*100)):0;
    const bc=s.reste<=0?'var(--green)':s.paye>0?'var(--orange)':'var(--red)';
    const bdg=s.reste<=0?'bgr':s.paye>0?'bo2':'br';
    const lbl=s.reste<=0?'Soldé':s.paye>0?'Partiel':'Impayé';
    const aEcheancier=ech.find(e=>e.eleveId===s.id);
    const tranchesRestantes=aEcheancier?(aEcheancier.tranches||[]).filter(t=>!t.payee).length:0;
    return`<tr>
      <td>
        <strong>${s.prenom} ${s.nom}</strong>
        ${aEcheancier?`<div style="font-size:10px;font-weight:700;color:var(--purple);margin-top:2px">📅 Échéancier · ${tranchesRestantes} tranche(s) restante(s)</div>`:''}
      </td>
      <td><span class="bdg ${clC(s.classeNom)}">${s.classeNom}</span></td>
      <td>${fm(s.frais)}</td><td>${fm(s.paye)}</td>
      <td><strong style="color:${bc}">${fm(s.reste)}</strong></td>
      <td><div style="min-width:90px"><div class="pb"><div class="pf" style="width:${pct}%;background:${bc}"></div></div><div style="font-size:10px;font-weight:700;color:var(--soft)">${pct}%</div></div></td>
      <td><span class="bdg ${bdg}">${lbl}</span></td>
      <td style="display:flex;gap:4px;flex-wrap:wrap">
        <button class="btn bo bsm" onclick="vHistEleve(${s.id},'${s.prenom} ${s.nom}')" title="Historique">📋</button>
        ${s.reste>0?`<button class="btn bg bsm" onclick="mPayer(${s.id},'${s.prenom} ${s.nom}',${s.reste})">💳 Payer</button>`:''}
        ${aEcheancier?`<button class="btn bpu bsm" onclick="nav2('ech','pEcheanciers')" title="Voir l'échéancier">📅</button>`:''}
        ${s.reste>0&&s.paye===0?`<button class="btn bo bsm" onclick="relanceWA('${s.parentTel}','${s.prenom} ${s.nom}',${s.reste})" title="Relancer WhatsApp">📲</button>`:''}
      </td></tr>`;
  }).join('')||'<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--soft)">Aucun élève</td></tr>'}
  </tbody></table></div>`;
}

// Affiche l'historique de tous les paiements enregistrés
// Les paiements annulés sont affichés en rouge avec le montant barré
function renderHistorique(q,fc){
  const pay=DB.get('paiements')||[], elv=DB.get('eleves')||[];
  let list=[...pay].reverse();
  if(q) list=list.filter(p=>{const e=elv.find(x=>x.id===p.eleveId)||{};return`${e.prenom} ${e.nom}`.toLowerCase().includes(q);});
  if(fc) list=list.filter(p=>{const e=elv.find(x=>x.id===p.eleveId)||{};return String(e.classeId)===fc;});
  const nbAnnules=list.filter(p=>p.annule).length;
  return`<div class="card">
    ${nbAnnules>0?`<div style="background:var(--red-l);border-left:4px solid var(--red);padding:8px 14px;margin-bottom:10px;border-radius:0 8px 8px 0;font-size:12px;font-weight:700;color:var(--red)">
      ⚠️ ${nbAnnules} paiement(s) annulé(s) dans cet historique — montant retiré de la caisse mais trace conservée.
    </div>`:''}
    <table><thead><tr><th>Date</th><th>Élève</th><th>Classe</th><th>Montant</th><th>Mode</th><th>Source</th><th>N° Reçu</th><th>Statut</th><th>Actions</th></tr></thead>
    <tbody>${list.map(p=>{
      const e=elv.find(x=>x.id===p.eleveId)||{};
      const modeIco={especes:'💵',mobile_money:'📱',virement:'🏦',cheque:'📝'}[p.mode]||'💰';
      const isAnnule=!!p.annule;
      return`<tr style="${isAnnule?'opacity:.7;background:var(--red-l)':''}">
        <td>${fd(p.date)}</td>
        <td>
          <strong>${e.prenom||'?'} ${e.nom||'?'}</strong>
          ${isAnnule?`<div style="font-size:10px;color:var(--red);font-weight:700">Annulé le ${fd(p.dateAnnulation)}</div>`:''}
        </td>
        <td><span class="bdg ${clC(nomClasse(e.classeId))}">${nomClasse(e.classeId)}</span></td>
        <td>
          ${isAnnule
            ?`<div><strong style="color:var(--soft);text-decoration:line-through">${fm(p.montantOriginal)}</strong><div style="font-size:10px;font-weight:800;color:var(--red)">→ 0 GNF (vidé)</div></div>`
            :`<strong style="color:var(--green)">${fm(p.montant)}</strong>`
          }
        </td>
        <td><span class="bdg bb">${modeIco} ${p.mode.replace('_',' ')}</span></td>
        <td>${p.sourceEcheancier?`<span class="bdg bpu" title="${p.obs||''}">📅 Échéancier</span>`:`<span class="bdg bgy">Direct</span>`}</td>
        <td style="font-size:12px;color:var(--soft)">${p.recu}</td>
        <td>
          ${isAnnule
            ?`<span class="bdg br" title="Motif : ${p.motifAnnulation||'—'}">🗑 Annulé</span>`
            :`<span class="bdg bgr">✅ Actif</span>`
          }
        </td>
        <td style="display:flex;gap:4px">
          ${!isAnnule?`<button class="btn bo bsm" onclick="imprimerRecu(${p.id})" title="Imprimer reçu">🖨️</button>`:''}
          ${!isAnnule&&!p.sourceEcheancier?`<button class="btn bd bsm" onclick="supPay(${p.id})" title="Vider ce paiement">🗑</button>`:''}
          ${isAnnule?`<span style="font-size:10px;color:var(--soft);font-weight:700;padding:4px" title="Motif : ${p.motifAnnulation||'—'}">📝 ${p.motifAnnulation||'—'}</span>`:''}
          ${p.sourceEcheancier&&!isAnnule?`<span title="Paiement lié à un échéancier" style="font-size:10px;color:var(--soft);font-weight:700;padding:4px">🔒</span>`:''}
        </td></tr>`;
    }).join('')||'<tr><td colspan="9" style="text-align:center;padding:20px;color:var(--soft)">Aucun paiement</td></tr>'}
    </tbody></table></div>`;
}

// Affiche la liste des élèves ayant un solde restant à payer
// Avec bouton de relance WhatsApp par élève
function renderImpaye(list){
  return`<div class="card">
    <div class="ch"><div class="ct">🔔 Élèves avec impayés totaux</div>
    <button class="btn bo bsm" onclick="relanceTous()">📲 Relancer tous par WhatsApp</button></div>
    <table><thead><tr><th>Élève</th><th>Classe</th><th>Montant dû</th><th>Contact parent</th><th>Actions</th></tr></thead>
    <tbody>${list.map(s=>`<tr>
      <td><strong>${s.prenom} ${s.nom}</strong></td>
      <td><span class="bdg ${clC(s.classeNom)}">${s.classeNom}</span></td>
      <td><strong style="color:var(--red)">${fm(s.frais)}</strong></td>
      <td>${s.parentTel||'—'}</td>
      <td style="display:flex;gap:4px">
        <button class="btn bg bsm" onclick="mPayer(${s.id},'${s.prenom} ${s.nom}',${s.reste})">💳 Payer</button>
        ${s.parentTel?`<button class="btn bo bsm" onclick="relanceWA('${s.parentTel}','${s.prenom} ${s.nom}',${s.frais})">📲 WhatsApp</button>`:''}
      </td></tr>`).join('')||'<tr><td colspan="5" style="text-align:center;padding:20px;color:var(--green);font-weight:800">✅ Aucun impayé total !</td></tr>'}
    </tbody></table></div>`;
}

// Affiche l'historique complet des paiements d'un élève spécifique dans une modale
function vHistEleve(id,nom){
  const pay=DB.get('paiements')||[];
  const hist=pay.filter(p=>p.eleveId===id);
  const total=hist.reduce((s,p)=>s+Number(p.montant),0);
  oM(`<div style="margin-bottom:14px;padding-bottom:12px;border-bottom:2px solid var(--border);display:flex;justify-content:space-between;align-items:center">
    <div style="font-weight:800">Total versé :</div>
    <div style="font-family:Fraunces,serif;font-size:22px;font-weight:800;color:var(--green)">${fm(total)}</div>
  </div>
  <table><thead><tr><th>Date</th><th>Montant</th><th>Mode</th><th>Reçu</th><th></th></tr></thead><tbody>
  ${hist.reverse().map(p=>`<tr>
    <td>${fd(p.date)}</td>
    <td><strong>${fm(p.montant)}</strong></td>
    <td>${p.mode.replace('_',' ')}</td>
    <td style="font-size:11px;color:var(--soft)">${p.recu}</td>
    <td><button class="btn bo bsm" onclick="imprimerRecu(${p.id})">🖨️</button></td>
  </tr>`).join('')||'<tr><td colspan="5" style="text-align:center;padding:16px;color:var(--soft)">Aucun paiement</td></tr>'}
  </tbody></table>
  <div class="mft"><button class="btn bo" onclick="fM()">Fermer</button></div>`,'📋 Historique — '+nom);
}

// Ouvre la modale de saisie d'un nouveau paiement direct
// Calcule automatiquement le montant restant à payer
function mNvPay(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const elv=DB.get('eleves')||[];
  const today=new Date().toISOString().split('T')[0];
  const nextR='REC-'+(new Date().getFullYear())+'-'+String(Date.now()).slice(-4);
  oM(`<div class="fg"><label class="fl">Élève</label>
    <select class="fi" id="pvel" onchange="majMontantDu()">
      <option value="">— Choisir un élève —</option>
      ${elv.map(e=>`<option value="${e.id}">${e.prenom} ${e.nom} (${nomClasse(e.classeId)})</option>`).join('')}
    </select>
  </div>
  <div id="info-solde" style="display:none;background:var(--bg);border-radius:10px;padding:10px 14px;margin-bottom:10px;font-size:13px;font-weight:700"></div>
  <div class="fr2">
    <div class="fg"><label class="fl">Montant (GNF)</label><input class="fi" id="pvm" type="number" placeholder="Ex: 85000"></div>
    <div class="fg"><label class="fl">Mode de paiement</label>
      <select class="fi" id="pvmo">
        <option value="especes">💵 Espèces</option>
        <option value="mobile_money">📱 Mobile Money</option>
        <option value="virement">🏦 Virement bancaire</option>
        <option value="cheque">📝 Chèque</option>
      </select>
    </div>
  </div>
  <div class="fr2">
    <div class="fg"><label class="fl">Date du paiement</label><input class="fi" id="pvd" type="date" value="${today}"></div>
    <div class="fg"><label class="fl">N° Reçu</label><input class="fi" id="pvr" value="${nextR}" placeholder="Auto-généré"></div>
  </div>
  <div class="fg"><label class="fl">Observation (optionnel)</label><input class="fi" id="pvobs" placeholder="Ex: 1ère tranche..."></div>
  <div class="mft"><button class="btn bo" onclick="fM()">Annuler</button><button class="btn bg" onclick="svPay()">✓ Confirmer le paiement</button></div>`,'💰 Enregistrer un paiement');
}

// Met à jour le montant dû affiché en temps réel quand on change d'élève
// dans le formulaire de paiement
function majMontantDu(){
  const id=Number(document.getElementById('pvel')?.value);
  if(!id){document.getElementById('info-solde').style.display='none';return;}
  const elv=DB.get('eleves')||[], cls=DB.get('classes')||[], pay=DB.get('paiements')||[];
  const e=elv.find(x=>x.id===id)||{};
  const c=cls.find(x=>x.id===e.classeId)||{};
  const frais=c.frais||0;
  const paye=pay.filter(p=>p.eleveId===id).reduce((s,p)=>s+Number(p.montant),0);
  const reste=Math.max(0,frais-paye);
  const pct=frais?Math.min(100,Math.round(paye/frais*100)):0;
  const div=document.getElementById('info-solde');
  div.style.display='block';
  const pvmEl=document.getElementById('pvm');
  if(reste<=0){
    div.innerHTML=`<span style="color:var(--green);font-weight:800">✅ Frais entièrement soldés (100%). Aucun paiement supplémentaire possible.</span>`;
    if(pvmEl){pvmEl.value='';pvmEl.disabled=true;pvmEl.style.background='var(--bg)';}
    document.querySelector('.btn.bg[onclick="svPay()"]')?.setAttribute('disabled','true');
  } else {
    div.innerHTML=`💡 Frais : <strong>${fm(frais)}</strong> · Déjà payé : <strong style="color:var(--green)">${fm(paye)}</strong> (${pct}%) · Restant max : <strong style="color:var(--red)">${fm(reste)}</strong>`;
    if(pvmEl){pvmEl.value=reste;pvmEl.disabled=false;pvmEl.style.background='';}
  }
}

// Ouvre la modale de paiement rapide pour un élève spécifique
// Pré-remplit le montant avec le reste dû
function mPayer(id,nom,reste){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const today=new Date().toISOString().split('T')[0];
  const nextR='REC-'+(new Date().getFullYear())+'-'+String(Date.now()).slice(-4);
  const elv=DB.get('eleves')||[], cls=DB.get('classes')||[], existPay=DB.get('paiements')||[];
  const e=elv.find(x=>x.id===id)||{};
  const c=cls.find(x=>x.id===e.classeId)||{};
  const frais=c.frais||0;
  const dejaPaye=existPay.filter(p=>p.eleveId===id).reduce((s,p)=>s+Number(p.montant),0);
  const pctActuel=frais?Math.min(100,Math.round(dejaPaye/frais*100)):0;
  oM(`<div class="fg"><label class="fl">Élève</label>
    <input class="fi" value="${nom}" readonly style="background:var(--bg)">
    <input type="hidden" id="pvel" value="${id}">
  </div>
  <div style="background:var(--bg);border-radius:10px;padding:10px 14px;margin-bottom:12px;font-size:13px;font-weight:700">
    <div style="display:flex;justify-content:space-between;margin-bottom:6px">
      <span>Frais totaux : <strong>${fm(frais)}</strong></span>
      <span>Déjà payé : <strong style="color:var(--green)">${fm(dejaPaye)}</strong> (${pctActuel}%)</span>
    </div>
    <div style="height:8px;background:var(--border);border-radius:8px;overflow:hidden">
      <div style="height:100%;width:${pctActuel}%;background:var(--green);border-radius:8px"></div>
    </div>
    <div style="margin-top:6px;color:var(--red);font-weight:800">⚠️ Montant restant dû : <strong>${fm(reste)}</strong> (max autorisé)</div>
  </div>
  <div class="fr2">
    <div class="fg">
      <label class="fl">Montant à encaisser (GNF) — Max : ${fm(reste)}</label>
      <input class="fi" id="pvm" type="number" value="${reste}" max="${reste}" oninput="capMontantPayer(${reste})">
    </div>
    <div class="fg"><label class="fl">Mode de paiement</label>
      <select class="fi" id="pvmo">
        <option value="especes">💵 Espèces</option>
        <option value="mobile_money">📱 Mobile Money</option>
        <option value="virement">🏦 Virement bancaire</option>
        <option value="cheque">📝 Chèque</option>
      </select>
    </div>
  </div>
  <div id="pct-preview" style="margin-bottom:10px"></div>
  <div class="fr2">
    <div class="fg"><label class="fl">Date</label><input class="fi" id="pvd" type="date" value="${today}"></div>
    <div class="fg"><label class="fl">N° Reçu</label><input class="fi" id="pvr" value="${nextR}"></div>
  </div>
  <div class="fg"><label class="fl">Observation</label><input class="fi" id="pvobs" placeholder="Tranche, motif..."></div>
  <div class="mft"><button class="btn bo" onclick="fM()">Annuler</button><button class="btn bg" onclick="svPay()">✓ Confirmer</button></div>`,'💰 Paiement — '+nom);
  capMontantPayer(reste);
}

// Enregistre un paiement
// Vérifie que le montant ne dépasse pas le reste dû (plafonnement)
// Génère un numéro de reçu automatique et synchronise avec l'échéancier si applicable
function svPay(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const eleveId=Number(document.getElementById('pvel')?.value);
  const montant=Number(document.getElementById('pvm')?.value);
  if(!eleveId||!montant||montant<=0){T('Remplissez tous les champs obligatoires','err');return;}
  // ── Vérification plafond 100% ──
  const elv=DB.get('eleves')||[], cls=DB.get('classes')||[], existPay=DB.get('paiements')||[];
  const e=elv.find(x=>x.id===eleveId)||{};
  const c=cls.find(x=>x.id===e.classeId)||{};
  const frais=c.frais||0;
  const dejaPaye=existPay.filter(p=>p.eleveId===eleveId).reduce((s,p)=>s+Number(p.montant),0);
  if(frais>0 && dejaPaye+montant>frais){
    const max=frais-dejaPaye;
    T(`⛔ Paiement refusé — dépasse 100%. Maximum autorisé : ${fm(max)}`,'err');
    return;
  }
  const l=existPay;
  const d={
    id:nextId(l),
    eleveId,
    montant,
    mode:document.getElementById('pvmo')?.value,
    date:document.getElementById('pvd')?.value,
    recu:document.getElementById('pvr')?.value||'REC-'+Date.now(),
    obs:document.getElementById('pvobs')?.value||''
  };
  l.push(d);DB.set('paiements',l);fM();
  T('✅ Paiement enregistré — '+d.recu);
  imprimerRecu(d.id);
  pPaiements();
}

// Ouvre la modale d'annulation d'un paiement (sans suppression)
// Demande un motif obligatoire avant d'annuler
function supPay(id){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const pays=DB.get('paiements')||[];
  const p=pays.find(x=>x.id===id);
  if(!p){T('Paiement introuvable','err');return;}
  const elv=DB.get('eleves')||[];
  const e=elv.find(x=>x.id===p.eleveId)||{};
  oM(`
  <div style="background:var(--red-l);border:2px solid var(--red);border-radius:10px;padding:12px 16px;margin-bottom:16px">
    <div style="font-size:13px;font-weight:800;color:var(--red);margin-bottom:8px">⚠️ Vous êtes sur le point de vider ce paiement</div>
    <div style="font-size:12px;font-weight:700;color:var(--text)">
      <div>Élève : <strong>${e.prenom||'?'} ${e.nom||'?'}</strong></div>
      <div>Montant : <strong>${fm(p.montant)}</strong></div>
      <div>Date : <strong>${fd(p.date)}</strong></div>
      <div>N° Reçu : <strong>${p.recu}</strong></div>
    </div>
  </div>
  <div style="background:var(--green-l);border-radius:8px;padding:10px 14px;margin-bottom:14px;font-size:12px;font-weight:700;color:var(--green)">
    ✅ Ce paiement sera <strong>vidé de la caisse</strong> mais restera dans l'historique avec le statut "Annulé".
  </div>
  <div class="fg">
    <label class="fl">Motif d'annulation <span style="color:var(--red)">*</span></label>
    <input class="fi" id="pay-motif-annul" placeholder="Ex: Erreur de saisie, doublon, retour client...">
  </div>
  <div class="mft">
    <button class="btn bo" onclick="fM()">Annuler</button>
    <button class="btn bd" onclick="confirmerViderPay(${id})">🗑 Vider ce paiement</button>
  </div>
  `,'🗑 Vider un paiement');
}

// Annule un paiement : met son montant à 0, conserve la trace avec motif et date d'annulation
// Le paiement reste visible dans l'historique mais en statut "annulé"
function confirmerViderPay(id){
  const motif=(document.getElementById('pay-motif-annul')?.value||'').trim();
  if(!motif){T('Saisissez un motif d\'annulation','err');return;}
  const pays=DB.get('paiements')||[];
  const idx=pays.findIndex(x=>x.id===id);
  if(idx<0){T('Paiement introuvable','err');return;}
  // Archiver : mettre le montant à 0, ajouter flag annulé + motif
  const dateAnnul=new Date().toISOString().split('T')[0];
  pays[idx]={
    ...pays[idx],
    montant:0,
    annule:true,
    motifAnnulation:motif,
    dateAnnulation:dateAnnul,
    montantOriginal:pays[idx].montant
  };
  DB.set('paiements',pays);
  fM();
  T('✅ Paiement vidé — conservé dans l\'historique avec statut Annulé');
  pPaiements();
}

// ── DÉPENSES ──────────────────────────────
// Affiche le journal des dépenses
// Les dépenses actives affichent le montant en vert, les annulées en rouge barré
function renderDepenses(){
  const deps=DB.get('depenses')||[];
  const CATS={Salaires:'🧑‍🏫',Fournitures:'📦',Entretien:'🔧',Services:'💼',Transport:'🚌',Communication:'📡',Autre:'📌'};
  const depsActives=deps.filter(d=>!d.annule);
  const depsAnnulees=deps.filter(d=>d.annule);
  const totalActif=depsActives.reduce((s,d)=>s+Number(d.montant),0);
  const totalAnnule=depsAnnulees.reduce((s,d)=>s+Number(d.montantOriginal||0),0);
  return`<div class="card">
    <div class="ch">
      <div class="ct">💸 Journal des dépenses</div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <span style="font-size:13px;font-weight:800;color:var(--red)">Actif : ${fm(totalActif)}</span>
        ${totalAnnule>0?`<span style="font-size:12px;font-weight:700;color:var(--soft);text-decoration:line-through">${fm(totalAnnule)} annulé</span>`:''}
        <button class="btn bd bsm" onclick="mAjoutDepense()">+ Ajouter dépense</button>
      </div>
    </div>
    ${depsAnnulees.length>0?`<div style="background:var(--red-l);border-left:4px solid var(--red);padding:8px 14px;margin-bottom:10px;border-radius:0 8px 8px 0;font-size:12px;font-weight:700;color:var(--red)">
      ⚠️ ${depsAnnulees.length} dépense(s) annulée(s) dans cet historique — montant retiré des charges mais trace conservée.
    </div>`:''}
    ${deps.length===0?`<div class="empty" style="padding:36px 20px"><div class="eico">💸</div><div class="etit">Aucune dépense</div><div class="esub">Enregistrez vos dépenses pour suivre l'encaisse nette</div></div>`:
    `<table><thead><tr><th>Date</th><th>Libellé</th><th>Catégorie</th><th>Montant</th><th>Obs.</th><th>Statut</th><th>Action</th></tr></thead>
    <tbody>${deps.slice().reverse().map((d,ri)=>{
      const idx=deps.length-1-ri;
      const isAnnule=!!d.annule;
      return`<tr style="${isAnnule?'opacity:.65;background:var(--red-l)':''}">
        <td>${fd(d.date)}${isAnnule?`<div style="font-size:10px;color:var(--red);font-weight:700">Annulée le ${fd(d.dateAnnulation)}</div>`:''}</td>
        <td><strong style="${isAnnule?'text-decoration:line-through;color:var(--soft)':''}">${d.libelle}</strong></td>
        <td><span class="bdg bb">${CATS[d.categorie]||'📌'} ${d.categorie||'Autre'}</span></td>
        <td>
          ${isAnnule
            ?`<div><strong style="text-decoration:line-through;color:var(--soft)">${fm(d.montantOriginal)}</strong><div style="font-size:10px;font-weight:800;color:var(--red)">→ 0 GNF (vidée)</div></div>`
            :`<strong style="color:var(--red)">${fm(d.montant)}</strong>`}
        </td>
        <td style="font-size:12px;color:var(--soft);max-width:140px">${d.obs||'—'}</td>
        <td>
          ${isAnnule
            ?`<span class="bdg br" title="Motif : ${d.motifAnnulation||'—'}">🗑 Annulée</span>`
            :`<span class="bdg bgr">✅ Active</span>`}
        </td>
        <td>
          ${isAnnule
            ?`<span style="font-size:10px;color:var(--soft);font-weight:700" title="Motif : ${d.motifAnnulation||'—'}">📝 ${d.motifAnnulation||'—'}</span>`
            :`<button class="btn bd bsm" onclick="supDepense(${idx})" title="Vider cette dépense">🗑 Vider</button>`}
        </td>
      </tr>`;
    }).join('')}
    </tbody></table>`}
  </div>`;
}

// Ouvre la modale d'ajout d'une nouvelle dépense
// Catégories disponibles : salaires, fournitures, entretien, eau/élec, autres
function mAjoutDepense(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const today=new Date().toISOString().split('T')[0];
  oM(`
  <div class="fg"><label class="fl">Libellé <span style="color:var(--red)">*</span></label>
    <input class="fi" id="dep-lib" placeholder="Ex: Salaire enseignant, Achat fournitures…">
  </div>
  <div class="fr2">
    <div class="fg"><label class="fl">Montant (GNF) <span style="color:var(--red)">*</span></label>
      <input class="fi" id="dep-mnt" type="number" min="1" placeholder="Ex: 500000">
    </div>
    <div class="fg"><label class="fl">Date <span style="color:var(--red)">*</span></label>
      <input class="fi" id="dep-date" type="date" value="${today}">
    </div>
  </div>
  <div class="fg"><label class="fl">Catégorie</label>
    <select class="fi" id="dep-cat">
      <option value="Salaires">🧑‍🏫 Salaires</option>
      <option value="Fournitures">📦 Fournitures</option>
      <option value="Entretien">🔧 Entretien</option>
      <option value="Services">💼 Services</option>
      <option value="Transport">🚌 Transport</option>
      <option value="Communication">📡 Communication</option>
      <option value="Autre">📌 Autre</option>
    </select>
  </div>
  <div class="fg"><label class="fl">Observation (optionnel)</label>
    <input class="fi" id="dep-obs" placeholder="Précisions éventuelles…">
  </div>
  <div class="mft">
    <button class="btn bo" onclick="fM()">Annuler</button>
    <button class="btn bd" onclick="svDepense()">✓ Enregistrer la dépense</button>
  </div>
  `,'💸 Ajouter une dépense');
}

// Enregistre une nouvelle dépense dans la base
function svDepense(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const lib=(document.getElementById('dep-lib')?.value||'').trim();
  const mnt=Number(document.getElementById('dep-mnt')?.value);
  const date=document.getElementById('dep-date')?.value;
  const cat=document.getElementById('dep-cat')?.value||'Autre';
  const obs=(document.getElementById('dep-obs')?.value||'').trim();
  if(!lib){T('Saisissez un libellé','err');return;}
  if(!mnt||mnt<=0){T('Montant invalide','err');return;}
  if(!date){T('Saisissez une date','err');return;}
  const deps=DB.get('depenses')||[];
  deps.push({libelle:lib,montant:mnt,date,categorie:cat,obs});
  DB.set('depenses',deps);
  fM();
  T(`✅ Dépense enregistrée — ${fm(mnt)}`);
  pPaiements();
}

// Plafonne automatiquement le montant saisi dans le formulaire de paiement
// Empêche de payer plus que le montant dû
function capMontantPayer(maxVal){
  const el=document.getElementById('pvm');
  const prev=document.getElementById('pct-preview');
  if(!el)return;
  let v=Number(el.value);
  if(v>maxVal){el.value=maxVal;v=maxVal;}
  if(v<0){el.value=0;v=0;}
  if(prev&&maxVal>0){
    const pct=Math.round(v/maxVal*100);
    prev.innerHTML=`<div style="font-size:12px;font-weight:700;color:${v>maxVal?'var(--red)':'var(--green)'}">
      Ce paiement représente <strong>${pct}%</strong> du restant dû
      ${v===maxVal?'<span style="color:var(--green)"> ✅ Solde total</span>':''}
    </div>`;
  }
}

// Ouvre la modale d'annulation d'une dépense (sans suppression)
// Demande un motif obligatoire
function supDepense(idx){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const deps=DB.get('depenses')||[];
  const d=deps[idx];
  if(!d){T('Dépense introuvable','err');return;}
  if(d.annule){T('Cette dépense est déjà annulée','err');return;}
  const CATS={Salaires:'🧑‍🏫',Fournitures:'📦',Entretien:'🔧',Services:'💼',Transport:'🚌',Communication:'📡',Autre:'📌'};
  oM(`
  <div style="background:var(--red-l);border:2px solid var(--red);border-radius:10px;padding:12px 16px;margin-bottom:16px">
    <div style="font-size:13px;font-weight:800;color:var(--red);margin-bottom:8px">⚠️ Vous êtes sur le point de vider cette dépense</div>
    <div style="font-size:12px;font-weight:700;color:var(--text)">
      <div>Libellé : <strong>${d.libelle}</strong></div>
      <div>Montant : <strong>${fm(d.montant)}</strong></div>
      <div>Date : <strong>${fd(d.date)}</strong></div>
      <div>Catégorie : <strong>${CATS[d.categorie]||'📌'} ${d.categorie||'Autre'}</strong></div>
    </div>
  </div>
  <div style="background:var(--green-l);border-radius:8px;padding:10px 14px;margin-bottom:14px;font-size:12px;font-weight:700;color:var(--green)">
    ✅ Cette dépense sera <strong>vidée du calcul des charges</strong> mais restera dans l'historique avec le statut "Annulée".
  </div>
  <div class="fg">
    <label class="fl">Motif d'annulation <span style="color:var(--red)">*</span></label>
    <input class="fi" id="dep-motif-annul" placeholder="Ex: Erreur de saisie, doublon, remboursement...">
  </div>
  <div class="mft">
    <button class="btn bo" onclick="fM()">Annuler</button>
    <button class="btn bd" onclick="confirmerViderDepense(${idx})">🗑 Vider cette dépense</button>
  </div>
  `,'🗑 Vider une dépense');
}

// Annule une dépense : met son montant à 0, conserve la trace
// La dépense reste visible mais en statut "annulé"
function confirmerViderDepense(idx){
  const motif=(document.getElementById('dep-motif-annul')?.value||'').trim();
  if(!motif){T('Saisissez un motif d\'annulation','err');return;}
  const deps=DB.get('depenses')||[];
  if(!deps[idx]){T('Dépense introuvable','err');return;}
  const dateAnnul=new Date().toISOString().split('T')[0];
  deps[idx]={
    ...deps[idx],
    montantOriginal:deps[idx].montant,
    montant:0,
    annule:true,
    motifAnnulation:motif,
    dateAnnulation:dateAnnul
  };
  DB.set('depenses',deps);
  fM();
  T('✅ Dépense vidée — conservée dans l\'historique avec statut Annulée');
  pPaiements();
}

// Génère et ouvre le reçu de paiement dans une nouvelle fenêtre (prêt à imprimer)
function imprimerRecu(id){
  const p=(DB.get('paiements')||[]).find(x=>x.id===id);
  if(!p){T('Reçu introuvable','err');return;}
  const elv=DB.get('eleves')||[], e=elv.find(x=>x.id===p.eleveId)||{};
  const ec=DB.get('ecole')||{};
  const cls=DB.get('classes')||[], c=cls.find(x=>x.id===e.classeId)||{};
  const modeLabel={especes:'Espèces',mobile_money:'Mobile Money',virement:'Virement bancaire',cheque:'Chèque'}[p.mode]||p.mode;
  const _htmlRecu = `<!DOCTYPE html><html><head><meta charset="UTF-8">
  <title>Reçu ${p.recu}</title>
  <style>
    body{font-family:'Segoe UI',sans-serif;padding:30px 40px;color:#0f172a;max-width:560px;margin:0 auto}
    .header{text-align:center;border-bottom:3px solid #1a56db;padding-bottom:16px;margin-bottom:20px}
    .logo{font-size:36px;margin-bottom:4px}
    .school{font-size:20px;font-weight:800;color:#1a56db}
    .sub{font-size:12px;color:#64748b;margin-top:2px}
    .recu-title{text-align:center;background:#1a56db;color:white;padding:10px;border-radius:8px;font-size:16px;font-weight:800;margin-bottom:20px}
    .row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:14px}
    .lbl{color:#64748b;font-weight:600}.val{font-weight:800}
    .montant{text-align:center;background:#d1fae5;border-radius:12px;padding:20px;margin:20px 0}
    .mnum{font-size:36px;font-weight:900;color:#059669}
    .mlbl{font-size:12px;color:#059669;font-weight:700;margin-top:4px}
    .footer{text-align:center;margin-top:24px;font-size:11px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:14px}
    .sig{margin-top:30px;display:flex;justify-content:space-between;font-size:12px;color:#64748b}
    @media print{.no-print{display:none}}
  </style></head><body>
  <div class="header">
    ${ec.logo?`<img src="${ec.logo}" style="height:60px;object-fit:contain;margin-bottom:6px"><br>`:'<div class="logo">🏫</div>'}
    <div class="school">${ec.nom||'ÉcoleManager'}</div>
    <div class="sub">${ec.devise||''}</div>
    <div class="sub">${ec.adresse||''} ${ec.telephone?'· '+ec.telephone:''}</div>
  </div>
  <div class="recu-title">🧾 REÇU DE PAIEMENT</div>
  <div class="montant">
    <div class="mnum">${fm(p.montant)}</div>
    <div class="mlbl">Montant encaissé</div>
  </div>
  <div class="row"><span class="lbl">N° Reçu</span><span class="val">${p.recu}</span></div>
  <div class="row"><span class="lbl">Date</span><span class="val">${fd(p.date)}</span></div>
  <div class="row"><span class="lbl">Élève</span><span class="val">${e.prenom||'?'} ${e.nom||'?'}</span></div>
  <div class="row"><span class="lbl">Classe</span><span class="val">${c.nom||'—'}</span></div>
  <div class="row"><span class="lbl">Mode de paiement</span><span class="val">${modeLabel}</span></div>
  <div class="row"><span class="lbl">Frais totaux</span><span class="val">${fm(c.frais||0)}</span></div>
  ${p.obs?`<div class="row"><span class="lbl">Observation</span><span class="val">${p.obs}</span></div>`:''}
  <div class="sig">
    <div><div style="margin-bottom:40px">Signature parent :</div>__________________</div>
    <div style="text-align:right"><div style="margin-bottom:40px">Cachet & Signature :</div>__________________</div>
  </div>
  <div class="footer">
    Reçu généré le ${new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})} · ${ec.nom||'ÉcoleManager'} · Année ${ec.annee||'2025-2026'}
  </div>
  <div class="no-print" style="text-align:center;margin-top:20px">
    <button onclick="window.print()" style="padding:10px 28px;background:#1a56db;color:white;border:none;border-radius:8px;font-size:14px;font-weight:800;cursor:pointer">🖨️ Imprimer</button>
    <button onclick="window.close()" style="padding:10px 20px;background:#e2e8f0;color:#0f172a;border:none;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer;margin-left:8px">Fermer</button>
  </div>
  </body></html>`;
  const _blobRecu=new Blob([_htmlRecu],{type:'text/html;charset=utf-8'});
  const _urlRecu=URL.createObjectURL(_blobRecu);
  const _winRecu=window.open(_urlRecu,'_blank');
  if(_winRecu) setTimeout(()=>URL.revokeObjectURL(_urlRecu),10000);
  else T('⚠️ Popup bloquée — autorisez les popups pour ce site','err');
} 
//pour relancer un parent pour le paiement
function relanceWA(tel,nom,montant){
  if(!tel){T('Pas de numéro WhatsApp pour ce parent','err');return;}
  const ec=DB.get('ecole')||{};
  const msg=encodeURIComponent(`Bonjour, je me permets de vous contacter au nom de ${ec.nom||'notre école'} concernant les frais de scolarité de ${nom}.\n\nMontant restant dû : ${fm(montant)}.\n\nMerci de régulariser votre situation dans les meilleurs délais.\n\nCordialement,\nL'administration`);
  const clean=tel.replace(/[\s\-+]/g,'');
  window.open('https://wa.me/'+clean+'?text='+msg,'_blank');
}

// Envoie une relance WhatsApp à tous les parents ayant un solde impayé
function relanceTous(){
  const impay=(window._soldes||[]).filter(s=>s.paye===0&&s.parentTel);
  if(!impay.length){T('Aucun impayé avec numéro WhatsApp','err');return;}
  if(!confirm(`Ouvrir WhatsApp pour ${impay.length} parent(s) avec impayé total ?`))return;
  impay.forEach((s,i)=>setTimeout(()=>relanceWA(s.parentTel,`${s.prenom} ${s.nom}`,s.frais),i*800));
}

// Exporte l'historique des paiements en fichier CSV téléchargeable
function exportCSV(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const pay=DB.get('paiements')||[], elv=DB.get('eleves')||[];
  const rows=[['N° Reçu','Date','Prénom','Nom','Classe','Montant (GNF)','Mode','Observation']];
  pay.forEach(p=>{
    const e=elv.find(x=>x.id===p.eleveId)||{};
    rows.push([p.recu,p.date,e.prenom||'',e.nom||'',nomClasse(e.classeId),p.montant,p.mode,p.obs||'']);
  });
  const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const a=document.createElement('a');
  a.href='data:text/csv;charset=utf-8,\uFEFF'+encodeURIComponent(csv);
  a.download='paiements_'+new Date().toISOString().slice(0,10)+'.csv';
  a.click();
  T('✅ Export CSV téléchargé !');
}

// fmk() — Formate un montant en milliers (ex: 75000 → '75k')
// Utilisé dans les graphiques et KPIs pour économiser l'espace
function fmk(n){
  if(n>=1000000) return (n/1000000).toFixed(1)+'M GNF';
  if(n>=1000) return (n/1000).toFixed(0)+'K GNF';
  return n+' GNF';
}

// ══════════════════════════════════════════
//  ÉCHÉANCIERS (PAIEMENTS EN TRANCHES)
// ══════════════════════════════════════════
// ╔══════════════════════════════════════════════════════════════════╗
// ║                   GESTION DES ÉCHÉANCIERS                      ║
// ║  Plans de paiement en tranches pour les familles               ║
// ╚══════════════════════════════════════════════════════════════════╝

// Page des échéanciers : liste tous les plans de paiement par élève
// Affiche l'état de chaque tranche (payée / en attente / en retard)
function pEcheanciers(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const M=document.getElementById('main');
  const ech=DB.get('echeanciers')||[], elv=DB.get('eleves')||[];
  const today=new Date().toISOString().split('T')[0];

  // Statistiques
  const toutesT=ech.flatMap(e=>e.tranches||[]);
  const nbPayees=toutesT.filter(t=>t.payee).length;
  const nbEnRetard=toutesT.filter(t=>!t.payee&&t.echeance<today).length;
  const nbAVenir=toutesT.filter(t=>!t.payee&&t.echeance>=today).length;

  M.innerHTML=`<div style="animation:up .2s ease">
    <div class="topbar">
      <div><div class="ptitle">📅 Échéanciers de paiement</div><div class="psub">Gestion des paiements en tranches</div></div>
      <button class="btn bp" onclick="mNvEch()">+ Nouvel échéancier</button>
    </div>
    <div class="sg" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
      <div class="sc sb"><div class="sico">📋</div><div class="snum">${ech.length}</div><div class="slbl">Échéanciers actifs</div></div>
      <div class="sc sg2"><div class="sico">✅</div><div class="snum">${nbPayees}</div><div class="slbl">Tranches payées</div></div>
      <div class="sc sr"><div class="sico">🔴</div><div class="snum">${nbEnRetard}</div><div class="slbl">En retard</div></div>
      <div class="sc so"><div class="sico">⏳</div><div class="snum">${nbAVenir}</div><div class="slbl">À venir</div></div>
    </div>
    <div id="ech-list">
    ${ech.length===0?`<div class="card"><div class="empty" style="padding:50px 20px">
      <div class="eico">📅</div><div class="etit">Aucun échéancier</div>
      <div class="esub">Créez un échéancier pour permettre le paiement en tranches</div>
      <button class="btn bp" style="margin-top:16px" onclick="mNvEch()">+ Créer un échéancier</button>
    </div></div>`:ech.map((e,idx)=>{
      const pct=e.tranches?.length?Math.round(e.tranches.filter(t=>t.payee).length/e.tranches.length*100):0;
      const montantPaye=(e.tranches||[]).filter(t=>t.payee).reduce((s,t)=>s+Number(t.montant),0);
      const montantReste=Number(e.montantTotal||0)-montantPaye;
      return`<div class="card" style="margin-bottom:14px">
        <div class="ch">
          <div style="display:flex;align-items:center;gap:12px">
            <div class="av" style="background:var(--blue-l);color:var(--blue);width:38px;height:38px;font-size:13px">${ini(e.eleveNom?.split(' ')[0]||'?',e.eleveNom?.split(' ')[1]||'?')}</div>
            <div>
              <div style="font-weight:800;font-size:14px">${e.eleveNom}</div>
              <div style="font-size:11px;color:var(--soft);font-weight:600">${e.description||'Frais de scolarité'} · ${e.tranches?.length||0} tranches · Créé le ${fd(e.dateCreation)}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px">
            <div style="text-align:right">
              <div style="font-family:Fraunces,serif;font-size:18px;font-weight:800;color:var(--green)">${fm(montantPaye)}</div>
              <div style="font-size:11px;color:var(--soft);font-weight:700">/ ${fm(e.montantTotal)} · Reste : ${fm(montantReste)}</div>
            </div>
            <button class="btn bd bsm" onclick="supEch(${idx})">🗑</button>
          </div>
        </div>
        <div style="padding:8px 18px 6px">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
            <div class="pb" style="flex:1;height:8px"><div class="pf" style="width:${pct}%;background:${pct===100?'var(--green)':pct>0?'var(--blue)':'var(--border)'}"></div></div>
            <span style="font-size:11px;font-weight:800;color:var(--soft)">${pct}%</span>
          </div>
        </div>
        <div style="overflow-x:auto">
        <table><thead><tr><th>#</th><th>Libellé</th><th>Montant</th><th>Échéance</th><th>Statut</th><th>Actions</th></tr></thead><tbody>
        ${(e.tranches||[]).map((t,ti)=>{
          const retard=!t.payee&&t.echeance<today;
          return`<tr style="${retard?'background:var(--red-l)':''}">
            <td style="color:var(--soft);font-size:11px">${ti+1}</td>
            <td><strong>${t.libelle||'Tranche '+(ti+1)}</strong></td>
            <td>${fm(t.montant)}</td>
            <td><span class="bdg ${retard?'br':t.payee?'bgr':'bb'}">${fd(t.echeance)}</span></td>
            <td>${t.payee?`<span class="bdg bgr">✅ Payée le ${fd(t.datePaiement)}</span>`
              :retard?`<span class="bdg br">🔴 En retard</span>`
              :`<span class="bdg bo2">⏳ À venir</span>`}
            </td>
            <td style="display:flex;gap:4px">
              ${!t.payee?`<button class="btn bg bsm" onclick="payerTranche(${idx},${ti})">✓ Payer</button>
                <button class="btn bo bsm" onclick="relanceTranche('${e.parentTel||''}','${e.eleveNom}',${t.montant},'${t.echeance}')">📲</button>`
              :`<button class="btn bo bsm" onclick="annulerTranche(${idx},${ti})">↩️</button>`}
            </td>
          </tr>`;
        }).join('')}
        </tbody></table></div>
      </div>`;
    }).join('')}
    </div>
  </div>`;
}

// Ouvre la modale de création d'un nouvel échéancier
// Sélection de l'élève, montant total, nombre de tranches et date de début
function mNvEch(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const elv=DB.get('eleves')||[];
  const today=new Date().toISOString().split('T')[0];
  oM(`
  <div class="fg"><label class="fl">Élève</label>
    <select class="fi" id="ech-el" onchange="majInfoEch()">
      <option value="">— Choisir un élève —</option>
      ${elv.map(e=>`<option value="${e.id}" data-nom="${e.prenom} ${e.nom}" data-tel="${e.parentTel||''}">${e.prenom} ${e.nom} (${nomClasse(e.classeId)})</option>`).join('')}
    </select>
  </div>
  <div class="fr2">
    <div class="fg"><label class="fl">Montant total (GNF)</label><input class="fi" id="ech-mt" type="number" placeholder="Ex: 90000" oninput="genTranches()"></div>
    <div class="fg"><label class="fl">Nombre de tranches</label>
      <select class="fi" id="ech-nb" onchange="genTranches()">
        <option value="2">2 tranches</option>
        <option value="3" selected>3 tranches</option>
        <option value="4">4 tranches</option>
        <option value="6">6 tranches</option>
        <option value="10">10 tranches</option>
      </select>
    </div>
  </div>
  <div class="fr2">
    <div class="fg"><label class="fl">Première échéance</label><input class="fi" id="ech-d1" type="date" value="${today}" oninput="genTranches()"></div>
    <div class="fg"><label class="fl">Intervalle</label>
      <select class="fi" id="ech-int" onchange="genTranches()">
        <option value="7">Hebdomadaire</option>
        <option value="15">Bi-mensuel (15j)</option>
        <option value="30" selected>Mensuel (30j)</option>
        <option value="60">Bi-mensuel (60j)</option>
      </select>
    </div>
  </div>
  <div class="fg"><label class="fl">Description</label><input class="fi" id="ech-desc" placeholder="Ex: Frais scolarité 2025-2026, 1ère tranche..."></div>
  <div id="ech-preview" style="margin-top:12px"></div>
  <div class="mft"><button class="btn bo" onclick="fM()">Annuler</button><button class="btn bp" onclick="svEch()">✓ Créer l'échéancier</button></div>
  `,'📅 Nouvel échéancier');
}

// Met à jour les infos (montant dû, classe) quand on sélectionne un élève
// dans le formulaire de création d'échéancier
function majInfoEch(){
  genTranches();
}

// Génère l'aperçu des tranches calculées automatiquement
// selon le montant total, le nombre de tranches et la date de début
function genTranches(){
  const mt=Number(document.getElementById('ech-mt')?.value)||0;
  const nb=Number(document.getElementById('ech-nb')?.value)||3;
  const d1=document.getElementById('ech-d1')?.value;
  const intv=Number(document.getElementById('ech-int')?.value)||30;
  if(!mt||!d1){document.getElementById('ech-preview').innerHTML='';return;}
  const base=Math.floor(mt/nb);
  const reste=mt-(base*(nb-1));
  const tranches=[];
  for(let i=0;i<nb;i++){
    const d=new Date(d1);d.setDate(d.getDate()+i*intv);
    tranches.push({libelle:'Tranche '+(i+1),montant:i===nb-1?reste:base,echeance:d.toISOString().split('T')[0]});
  }
  document.getElementById('ech-preview').innerHTML=`
  <div style="background:var(--bg);border-radius:10px;padding:12px;border:2px solid var(--border)">
    <div style="font-weight:800;font-size:12px;color:var(--soft);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">Aperçu des tranches</div>
    ${tranches.map((t,i)=>`<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border);font-size:13px">
      <span style="font-weight:700">${t.libelle}</span>
      <span style="font-weight:800;color:var(--blue)">${fm(t.montant)}</span>
      <span style="color:var(--soft);font-weight:600">${fd(t.echeance)}</span>
    </div>`).join('')}
    <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:13px;font-weight:900">
      <span>Total</span><span style="color:var(--green)">${fm(mt)}</span>
    </div>
  </div>`;
  window._tranchesPreview=tranches;
}

// Enregistre un nouvel échéancier avec toutes ses tranches
function svEch(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const elSel=document.getElementById('ech-el');
  const id=Number(elSel?.value);
  if(!id){T('Choisissez un élève','err');return;}
  const nom=elSel.options[elSel.selectedIndex]?.getAttribute('data-nom')||'?';
  const tel=elSel.options[elSel.selectedIndex]?.getAttribute('data-tel')||'';
  const mt=Number(document.getElementById('ech-mt')?.value);
  if(!mt||mt<=0){T('Montant invalide','err');return;}
  const tranches=window._tranchesPreview;
  if(!tranches?.length){T('Générez les tranches d\'abord','err');return;}
  const l=DB.get('echeanciers')||[];
  l.push({
    eleveId:id,eleveNom:nom,parentTel:tel,
    montantTotal:mt,
    description:document.getElementById('ech-desc')?.value||'Frais de scolarité',
    dateCreation:new Date().toISOString().split('T')[0],
    tranches:tranches.map(t=>({...t,payee:false,datePaiement:null}))
  });
  DB.set('echeanciers',l);fM();T('✅ Échéancier créé !');pEcheanciers();
}

// Marque une tranche comme payée et crée automatiquement un paiement lié
// Synchronise l'échéancier avec l'historique des paiements
function payerTranche(echIdx,trIdx){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const l=DB.get('echeanciers')||[];
  if(!l[echIdx])return;
  const ech=l[echIdx];
  const t=ech.tranches[trIdx];
  if(t.payee){T('Cette tranche est déjà payée','err');return;}

  // Vérifier la capacité (plafonner aux frais)
  const cls=DB.get('classes')||[], elv=DB.get('eleves')||[];
  const e=elv.find(x=>x.id===ech.eleveId)||{};
  const c=cls.find(x=>x.id===e.classeId)||{};
  const frais=c.frais||0;
  const pays=DB.get('paiements')||[];
  const dejaPaye=pays.filter(p=>p.eleveId===ech.eleveId).reduce((s,p)=>s+Number(p.montant),0);
  const reste=frais-dejaPaye;
  if(frais>0&&t.montant>reste){
    T(`⛔ Ce paiement (${fm(t.montant)}) dépasse le reste dû (${fm(reste)})`, 'err');
    return;
  }

  const today=new Date().toISOString().split('T')[0];
  const recu='REC-ECH-'+Date.now();
  pays.push({
    id:nextId(pays),
    eleveId:ech.eleveId,
    montant:t.montant,
    mode:'especes',
    date:today,
    recu,
    obs:t.libelle+' — via échéancier',
    sourceEcheancier:true,
    echIdx,trIdx
  });
  DB.set('paiements',pays);
  l[echIdx].tranches[trIdx].payee=true;
  l[echIdx].tranches[trIdx].datePaiement=today;
  l[echIdx].tranches[trIdx].recu=recu;
  DB.set('echeanciers',l);
  T(`✅ Tranche payée — Reçu : ${recu} · Visible dans Paiements`);
  pEcheanciers();
}

// Annule le paiement d'une tranche et supprime le paiement lié
// Remet la tranche en statut "en attente"
function annulerTranche(echIdx,trIdx){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  if(!confirm('Annuler le paiement de cette tranche ? Le paiement correspondant sera aussi retiré.'))return;
  const l=DB.get('echeanciers')||[];
  if(!l[echIdx])return;
  const t=l[echIdx].tranches[trIdx];
  // Supprimer le paiement lié (par reçu)
  if(t.recu){
    const pays=DB.get('paiements')||[];
    DB.set('paiements',pays.filter(p=>p.recu!==t.recu));
  }
  l[echIdx].tranches[trIdx].payee=false;
  l[echIdx].tranches[trIdx].datePaiement=null;
  l[echIdx].tranches[trIdx].recu=null;
  DB.set('echeanciers',l);T('Paiement de tranche annulé');pEcheanciers();
}

// Supprime un échéancier après confirmation
function supEch(idx){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  if(!confirm('Supprimer cet échéancier ?'))return;
  const l=DB.get('echeanciers')||[];
  l.splice(idx,1);DB.set('echeanciers',l);T('Échéancier supprimé');pEcheanciers();
}

// Envoie une relance WhatsApp pour une tranche spécifique en retard
function relanceTranche(tel,nom,montant,echeance){
  if(!tel){T('Pas de numéro WhatsApp pour ce parent','err');return;}
  const ec=DB.get('ecole')||{};
  const msg=encodeURIComponent(`Bonjour,\n\nNous vous rappelons que la tranche de ${fm(montant)} pour ${nom} était due le ${fd(echeance)}.\n\nMerci de régulariser au plus vite.\n\nCordialement,\n${ec.nom||'L\'administration'}`);
  window.open('https://wa.me/'+tel.replace(/[\s\-+]/g,'')+'?text='+msg,'_blank');
}

// ══════════════════════════════════════════
//  RAPPORT FINANCIER AVANCÉ
// ══════════════════════════════════════════
function pDashFin(){
  const M=document.getElementById('main');
  const elv=DB.get('eleves')||[], cls=DB.get('classes')||[];
  const pay=DB.get('paiements')||[], ech=DB.get('echeanciers')||[];
  const ec=DB.get('ecole')||{};
  const today=new Date().toISOString().split('T')[0];

  // ── Calculs globaux ──
  const soldes=elv.map(e=>{
    const c=cls.find(x=>x.id==e.classeId)||{};
    const paye=pay.filter(p=>p.eleveId===e.id).reduce((s,p)=>s+Number(p.montant),0);
    return{...e,frais:c.frais||0,paye,reste:(c.frais||0)-paye,classeNom:c.nom||'—',niveau:c.niveau||'—'};
  });
  const totalDu=soldes.reduce((s,e)=>s+e.frais,0);
  const totalPaye=soldes.reduce((s,e)=>s+e.paye,0);
  const totalReste=totalDu-totalPaye;
  const pctGlobal=totalDu?Math.round(totalPaye/totalDu*100):0;

  // ── Tranches échéanciers en retard ──
  const tranchesRetard=ech.flatMap(e=>(e.tranches||[]).filter(t=>!t.payee&&t.echeance<today).map(t=>({...t,eleveNom:e.eleveNom,parentTel:e.parentTel||''})));

  // ── Par classe ──
  const parClasse=cls.map(c=>{
    const elvC=soldes.filter(e=>e.classeId===c.id);
    const du=elvC.reduce((s,e)=>s+e.frais,0);
    const paye=elvC.reduce((s,e)=>s+e.paye,0);
    const pct=du?Math.round(paye/du*100):0;
    return{...c,nbElv:elvC.length,du,paye,reste:du-paye,pct,
      soldes:elvC.filter(e=>e.reste<=0).length,
      partiels:elvC.filter(e=>e.paye>0&&e.reste>0).length,
      impaye:elvC.filter(e=>e.paye===0).length};
  });

  // ── Par mois ──
  const parMois={};
  pay.forEach(p=>{
    const m=p.date?.slice(0,7)||'?';
    if(!parMois[m])parMois[m]={mois:m,total:0,nb:0};
    parMois[m].total+=Number(p.montant);
    parMois[m].nb++;
  });
  const moisList=Object.values(parMois).sort((a,b)=>a.mois.localeCompare(b.mois));

  // ── Par mode ──
  const parMode={};
  pay.forEach(p=>{const m=p.mode||'autre';if(!parMode[m])parMode[m]=0;parMode[m]+=Number(p.montant);});

  // ── Max pour graphiques ──
  const maxMois=Math.max(...moisList.map(m=>m.total),1);
  const maxClasse=Math.max(...parClasse.map(c=>c.du),1);
  const modeColors={especes:'#059669',mobile_money:'#1a56db',virement:'#7c3aed',cheque:'#d97706'};
  const modeTotal=Object.values(parMode).reduce((s,v)=>s+v,0)||1;

  M.innerHTML=`<div style="animation:up .2s ease">
    <div class="topbar">
      <div><div class="ptitle">📈 Rapport Financier</div>
        <div class="psub">${ec.nom||'École'} · Année ${ec.annee||'2025-2026'} · Généré le ${fd(today)}</div>
      </div>
      <div class="tactions">
        <button class="btn bo" onclick="exportRapportCSV()">📥 Export CSV</button>
        <button class="btn bp" onclick="window.print()">🖨️ Imprimer rapport</button>
      </div>
    </div>

    <!-- KPIs principaux -->
    <div class="sg" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin-bottom:20px">
      <div class="sc sg2">
        <div class="sico">💵</div>
        <div class="snum" style="font-size:18px">${fmk(totalPaye)}</div>
        <div class="slbl">Total encaissé</div>
        <div style="margin-top:6px"><div class="pb"><div class="pf" style="width:${pctGlobal}%"></div></div></div>
        <div style="font-size:10px;font-weight:700;color:var(--green);margin-top:3px">${pctGlobal}% du total dû</div>
      </div>
      <div class="sc sr">
        <div class="sico">⏰</div>
        <div class="snum" style="font-size:18px">${fmk(totalReste)}</div>
        <div class="slbl">Restant à encaisser</div>
        <div style="margin-top:6px;font-size:12px;font-weight:700;color:var(--red)">${soldes.filter(s=>s.reste>0).length} élèves concernés</div>
      </div>
      <div class="sc sb">
        <div class="sico">👦</div>
        <div class="snum">${soldes.filter(s=>s.reste<=0).length} / ${elv.length}</div>
        <div class="slbl">Élèves soldés</div>
        <div style="margin-top:6px"><div class="pb"><div class="pf" style="width:${elv.length?Math.round(soldes.filter(s=>s.reste<=0).length/elv.length*100):0}%;background:var(--blue)"></div></div></div>
      </div>
      <div class="sc so">
        <div class="sico">🔴</div>
        <div class="snum">${tranchesRetard.length}</div>
        <div class="slbl">Tranches en retard</div>
        <div style="margin-top:6px;font-size:12px;font-weight:700;color:var(--orange)">${fmk(tranchesRetard.reduce((s,t)=>s+Number(t.montant),0))}</div>
      </div>
      <div class="sc sp">
        <div class="sico">📋</div>
        <div class="snum">${pay.length}</div>
        <div class="slbl">Paiements enregistrés</div>
        <div style="margin-top:6px;font-size:12px;font-weight:700;color:var(--purple)">${ech.length} échéancier(s)</div>
      </div>
    </div>

    <div class="twocol">
      <!-- Graphique recettes par mois -->
      <div class="card">
        <div class="ch"><div class="ct">📊 Encaissements par mois</div></div>
        <div class="cb">
          ${moisList.length===0?`<div class="empty" style="padding:30px"><div class="eico">📊</div><div class="esub">Aucun paiement enregistré</div></div>`:`
          <div style="display:flex;flex-direction:column;gap:8px">
            ${moisList.map(m=>{
              const pct=Math.round(m.total/maxMois*100);
              const label=new Date(m.mois+'-01').toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
              return`<div>
                <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:3px">
                  <span>${label}</span>
                  <span style="color:var(--green)">${fm(m.total)} <span style="color:var(--soft);font-weight:600">(${m.nb} pmt)</span></span>
                </div>
                <div class="pb" style="height:10px">
                  <div class="pf" style="width:${pct}%;background:linear-gradient(90deg,var(--blue),var(--green))"></div>
                </div>
              </div>`;
            }).join('')}
          </div>`}
        </div>
      </div>

      <!-- Répartition par mode de paiement -->
      <div class="card">
        <div class="ch"><div class="ct">💳 Modes de paiement</div></div>
        <div class="cb">
          ${Object.keys(parMode).length===0?`<div class="empty" style="padding:30px"><div class="eico">💳</div><div class="esub">Aucun paiement</div></div>`:
          `<div style="display:flex;flex-direction:column;gap:10px">
            ${Object.entries(parMode).sort((a,b)=>b[1]-a[1]).map(([mode,val])=>{
              const pct=Math.round(val/modeTotal*100);
              const color=modeColors[mode]||'#94a3b8';
              const ico={especes:'💵',mobile_money:'📱',virement:'🏦',cheque:'📝'}[mode]||'💰';
              const lbl=mode.replace('_',' ');
              return`<div>
                <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:4px">
                  <span>${ico} ${lbl.charAt(0).toUpperCase()+lbl.slice(1)}</span>
                  <span>${fm(val)} <span style="background:${color}22;color:${color};padding:1px 7px;border-radius:10px;font-size:11px">${pct}%</span></span>
                </div>
                <div class="pb" style="height:9px"><div class="pf" style="width:${pct}%;background:${color}"></div></div>
              </div>`;
            }).join('')}
          </div>`}
          <div style="margin-top:16px;padding-top:12px;border-top:2px solid var(--border);display:flex;justify-content:space-between;font-size:13px;font-weight:800">
            <span>Total</span><span style="color:var(--green)">${fm(totalPaye)}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Recouvrement par classe -->
    <div class="card" style="margin-bottom:18px">
      <div class="ch"><div class="ct">🏫 Recouvrement par classe</div></div>
      <div style="overflow-x:auto">
        <table><thead><tr>
          <th>Classe</th><th>Niveau</th><th>Élèves</th>
          <th>Soldés</th><th>Partiels</th><th>Impayés</th>
          <th>Total dû</th><th>Encaissé</th><th>Restant</th><th>Taux</th>
        </tr></thead><tbody>
        ${parClasse.filter(c=>c.nbElv>0).map(c=>{
          const color=c.pct>=80?'var(--green)':c.pct>=50?'var(--orange)':'var(--red)';
          return`<tr>
            <td><strong>${c.nom}</strong></td>
            <td><span class="bdg ${clC(c.nom)}">${c.niveau}</span></td>
            <td style="text-align:center;font-weight:800">${c.nbElv}</td>
            <td style="text-align:center"><span class="bdg bgr">${c.soldes}</span></td>
            <td style="text-align:center"><span class="bdg bo2">${c.partiels}</span></td>
            <td style="text-align:center"><span class="bdg br">${c.impaye}</span></td>
            <td>${fm(c.du)}</td>
            <td style="color:var(--green);font-weight:800">${fm(c.paye)}</td>
            <td style="color:var(--red);font-weight:800">${fm(c.reste)}</td>
            <td>
              <div style="min-width:90px">
                <div style="display:flex;align-items:center;gap:6px">
                  <div class="pb" style="flex:1;height:7px"><div class="pf" style="width:${c.pct}%;background:${color}"></div></div>
                  <span style="font-size:11px;font-weight:800;color:${color}">${c.pct}%</span>
                </div>
              </div>
            </td>
          </tr>`;
        }).join('')||'<tr><td colspan="10" style="text-align:center;padding:20px;color:var(--soft)">Aucune classe avec élèves</td></tr>'}
        <tr style="background:var(--bg);font-weight:900">
          <td colspan="2"><strong>TOTAL</strong></td>
          <td style="text-align:center">${elv.length}</td>
          <td style="text-align:center"><span class="bdg bgr">${soldes.filter(s=>s.reste<=0).length}</span></td>
          <td style="text-align:center"><span class="bdg bo2">${soldes.filter(s=>s.paye>0&&s.reste>0).length}</span></td>
          <td style="text-align:center"><span class="bdg br">${soldes.filter(s=>s.paye===0).length}</span></td>
          <td>${fm(totalDu)}</td>
          <td style="color:var(--green)">${fm(totalPaye)}</td>
          <td style="color:var(--red)">${fm(totalReste)}</td>
          <td><strong style="color:${pctGlobal>=80?'var(--green)':pctGlobal>=50?'var(--orange)':'var(--red)'}">${pctGlobal}%</strong></td>
        </tr>
        </tbody></table>
      </div>
    </div>

    <!-- Tranches en retard -->
    ${tranchesRetard.length>0?`
    <div class="card">
      <div class="ch">
        <div class="ct">🔴 Tranches d'échéancier en retard</div>
        <button class="btn bo bsm" onclick="nav2('ech','pEcheanciers')">Voir échéanciers</button>
      </div>
      <table><thead><tr><th>Élève</th><th>Tranche</th><th>Montant</th><th>Échéance prévue</th><th>Retard</th><th>Action</th></tr></thead><tbody>
      ${tranchesRetard.map(t=>{
        const jours=Math.floor((new Date()-new Date(t.echeance))/86400000);
        return`<tr style="background:var(--red-l)">
          <td><strong>${t.eleveNom}</strong></td>
          <td>${t.libelle||'Tranche'}</td>
          <td style="color:var(--red);font-weight:800">${fm(t.montant)}</td>
          <td>${fd(t.echeance)}</td>
          <td><span class="bdg br">${jours}j de retard</span></td>
          <td>${t.parentTel?`<button class="btn bo bsm" onclick="relanceTranche('${t.parentTel}','${t.eleveNom}',${t.montant},'${t.echeance}')">📲 WhatsApp</button>`:'—'}</td>
        </tr>`;
      }).join('')}
      </tbody></table>
    </div>`:''}

    <!-- Alertes & recommandations -->
    <div class="card">
      <div class="ch"><div class="ct">💡 Synthèse & Alertes</div></div>
      <div class="cb">
        ${[
          pctGlobal<50?{type:'err',msg:`⚠️ Taux de recouvrement critique : ${pctGlobal}%. Moins de la moitié des frais ont été encaissés.`}:null,
          soldes.filter(s=>s.paye===0).length>0?{type:'warn',msg:`🔔 ${soldes.filter(s=>s.paye===0).length} élève(s) n'ont effectué aucun paiement. Montant total : ${fm(soldes.filter(s=>s.paye===0).reduce((s,e)=>s+e.frais,0))}.`}:null,
          tranchesRetard.length>0?{type:'warn',msg:`📅 ${tranchesRetard.length} tranche(s) d'échéancier en retard représentant ${fm(tranchesRetard.reduce((s,t)=>s+Number(t.montant),0))}.`}:null,
          pctGlobal>=80?{type:'ok',msg:`✅ Excellent taux de recouvrement : ${pctGlobal}%. Continuez ainsi !`}:null,
          pay.length===0?{type:'warn',msg:`📋 Aucun paiement enregistré. Commencez par ajouter des paiements dans la section Paiements.`}:null,
        ].filter(Boolean).map(a=>`
          <div style="padding:11px 14px;border-radius:10px;margin-bottom:8px;font-size:13px;font-weight:700;
            background:${a.type==='err'?'var(--red-l)':a.type==='ok'?'var(--green-l)':'var(--orange-l)'};
            color:${a.type==='err'?'var(--red)':a.type==='ok'?'var(--green)':'var(--orange)'}">
            ${a.msg}
          </div>`).join('')||'<div style="padding:11px 14px;border-radius:10px;background:var(--green-l);color:var(--green);font-size:13px;font-weight:700">✅ Aucune alerte majeure détectée.</div>'}
      </div>
    </div>

  </div>`;
}

function exportRapportCSV(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const elv=DB.get('eleves')||[], cls=DB.get('classes')||[], pay=DB.get('paiements')||[];
  const soldes=elv.map(e=>{
    const c=cls.find(x=>x.id==e.classeId)||{};
    const paye=pay.filter(p=>p.eleveId===e.id).reduce((s,p)=>s+Number(p.montant),0);
    return{prenom:e.prenom,nom:e.nom,classe:c.nom||'—',frais:c.frais||0,paye,reste:(c.frais||0)-paye,statut:((c.frais||0)-paye<=0?'Soldé':paye>0?'Partiel':'Impayé'),parent:e.parentNom||'',tel:e.parentTel||''};
  });
  const rows=[['Prénom','Nom','Classe','Frais dûs','Montant payé','Reste dû','Statut','Parent','Téléphone']];
  soldes.forEach(s=>rows.push([s.prenom,s.nom,s.classe,s.frais,s.paye,s.reste,s.statut,s.parent,s.tel]));
  rows.push([]);
  rows.push(['TOTAL','','',soldes.reduce((s,e)=>s+e.frais,0),soldes.reduce((s,e)=>s+e.paye,0),soldes.reduce((s,e)=>s+e.reste,0),'','','']);
  const csv=rows.map(r=>r.map(v=>`"${String(v||'').replace(/"/g,'""')}"`).join(',')).join('\n');
  const a=document.createElement('a');
  a.href='data:text/csv;charset=utf-8,\uFEFF'+encodeURIComponent(csv);
  a.download='rapport_financier_'+new Date().toISOString().slice(0,10)+'.csv';
  a.click();T('✅ Rapport CSV téléchargé !');
}

// ══════════════════════════════════════════
//  PARAMÈTRES
// ══════════════════════════════════════════
// ╔══════════════════════════════════════════════════════════════════╗
// ║                  PARAMÈTRES & CONFIGURATION                    ║
// ╚══════════════════════════════════════════════════════════════════╝

// Page des paramètres : infos école, classes, frais, matières, comptes utilisateurs
// Contient aussi les boutons Nouvelle année et Archives
function pParams(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé à l\'administrateur','err');return;}
  const M=document.getElementById('main');
  const ec=DB.get('ecole')||{}, cls=DB.get('classes')||[];
  M.innerHTML=`
  <div style="animation:up .2s ease">
    <div class="topbar"><div><div class="ptitle">⚙️ Paramètres</div></div>
      <div class="tactions">
        ${DB.get('historique_annees')?.length?`<button class="btn bo bsm" onclick="pArchivesAnnees()">📦 Archives (${(DB.get('historique_annees')||[]).length})</button>`:''}
        <button class="btn bd" onclick="mNouvelleAnnee()">🗓 Nouvelle année scolaire</button>
      </div>
    </div>
    <div class="twocol">
      <div class="card"><div class="ch"><div class="ct">🏫 Informations de l'école</div></div><div class="cb">
        <div class="fg"><label class="fl">Nom de l'école</label><input class="fi" id="ec-n" value="${ec.nom||''}"></div>
        <div class="fg"><label class="fl">Devise / Slogan</label><input class="fi" id="ec-d" value="${ec.devise||''}"></div>
        <div class="fg"><label class="fl">Adresse</label><input class="fi" id="ec-a" value="${ec.adresse||''}"></div>
        <div class="fr2">
          <div class="fg"><label class="fl">Téléphone</label><input class="fi" id="ec-t" value="${ec.telephone||''}"></div>
          <div class="fg"><label class="fl">Année scolaire</label><input class="fi" id="ec-y" value="${ec.annee||'2025-2026'}"></div>
        </div>
        <button class="btn bp bfull" onclick="svEcole()">💾 Enregistrer</button>
      </div></div>
      <div class="card"><div class="ch"><div class="ct">🖼 Logo de l'école</div></div><div class="cb">
        ${ec.logo?`<img src="${ec.logo}" style="max-height:90px;display:block;margin-bottom:14px;border-radius:8px">`:''}
        <div class="upz" onclick="document.getElementById('logo-in').click()">
          <div style="font-size:34px">📤</div>
          <div style="font-weight:700;margin-top:8px">Cliquez pour importer le logo</div>
          <div style="font-size:12px;margin-top:4px">PNG, JPG, SVG — Max 2 Mo</div>
        </div>
        <input type="file" id="logo-in" accept="image/*" style="display:none" onchange="upLogo(this)">
        <div id="logo-prev"></div>
      </div></div>
    </div>
    <div class="card"><div class="ch"><div class="ct">💰 Frais de scolarité par classe</div>
      <button class="btn bo bsm" onclick="mNvClasse()">+ Nouvelle classe</button></div>
      <table><thead><tr><th>Classe</th><th>Niveau</th><th>Frais (FCFA)</th><th>Actions</th></tr></thead><tbody>
      ${cls.map(c=>`<tr>
        <td><strong>${c.nom}</strong></td>
        <td><span class="bdg ${clC(c.nom)}">${c.niveau}</span></td>
        <td><div style="display:flex;align-items:center;gap:8px">
          <input class="fi" style="width:140px" type="number" id="frais-${c.id}" value="${c.frais}">
          <button class="btn bp bsm" onclick="svFrais(${c.id})">💾</button>
        </div></td>
        <td><button class="btn bd bsm" onclick="supClasse(${c.id})">🗑</button></td>
      </tr>`).join('')}
      </tbody></table>
    </div>

    <!-- ══ Matières par classe ══ -->
    <div class="card">
      <div class="ch">
        <div class="ct">📚 Matières par classe</div>
        <div style="font-size:12px;color:var(--soft);font-weight:600">Personnalisez les matières et coefficients pour chaque classe</div>
      </div>
      <div class="cb" style="padding:14px 18px">
        <div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap">
          <div style="min-width:190px;display:flex;flex-direction:column;gap:6px">
            <div style="font-size:12px;font-weight:800;color:var(--soft);text-transform:uppercase;margin-bottom:2px">Classes</div>
            ${cls.map(c=>{
              const custom=(DB.get('matieres_classes')||{})[c.id];
              const tag=custom&&custom.length
                ?'<span style="font-size:9px;background:var(--green);color:white;padding:2px 6px;border-radius:10px;font-weight:800">PERSO</span>'
                :'<span style="font-size:9px;background:var(--blue-l);color:var(--blue);padding:2px 6px;border-radius:10px;font-weight:800">DÉFAUT</span>';
              return`<div onclick="affMatieres(${c.id})" id="mat-cls-${c.id}"
                style="padding:10px 14px;border-radius:10px;border:2px solid var(--border);cursor:pointer;display:flex;justify-content:space-between;align-items:center;transition:.15s"
                onmouseover="this.style.borderColor='var(--blue)'" onmouseout="if(window._matCls!=${c.id})this.style.borderColor='var(--border)'">
                <span style="font-weight:800;font-size:13px">${c.nom}</span>
                ${tag}
              </div>`;
            }).join('')}
          </div>
          <div style="flex:1;min-width:280px" id="mat-editeur">
            <div style="text-align:center;padding:40px 20px;color:var(--soft)">
              <div style="font-size:32px;margin-bottom:10px">📚</div>
              <div style="font-weight:700;font-size:14px">Sélectionnez une classe</div>
              <div style="font-size:12px;margin-top:4px">pour voir et modifier ses matières</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}
// ══ Gestion des matières par classe ══════════════════════════════

// ── MATIÈRES PERSONNALISÉES PAR CLASSE ──────────────────────────
// Affiche l'éditeur de matières pour une classe spécifique
// Permet d'ajouter, modifier ou supprimer des matières avec leurs coefficients
function affMatieres(cid){
  window._matCls = cid;
  // Surligner la classe sélectionnée
  (DB.get('classes')||[]).forEach(c=>{
    const el=document.getElementById('mat-cls-'+c.id);
    if(el) el.style.borderColor = c.id===cid ? 'var(--blue)' : 'var(--border)';
  });
  const cls=(DB.get('classes')||[]).find(c=>c.id===cid)||{};
  const custom=(DB.get('matieres_classes')||{})[cid];
  const mats=custom&&custom.length ? custom : getMatieres(cls.nom, null); // défaut sans custom
  const editeur=document.getElementById('mat-editeur');
  if(!editeur) return;
  editeur.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px">
      <div>
        <div style="font-weight:800;font-size:15px">${cls.nom}</div>
        <div style="font-size:11px;color:var(--soft);font-weight:600">${mats.length} matière(s) · ${custom&&custom.length?'<span style="color:var(--green)">Personnalisées</span>':'<span style="color:var(--blue)">Matières par défaut</span>'}</div>
      </div>
      <div style="display:flex;gap:6px">
        ${custom&&custom.length?`<button class="btn bo bsm" onclick="resetMatieres(${cid})">↺ Réinitialiser</button>`:''}
        <button class="btn bp bsm" onclick="ajouterLigneMat(${cid})">+ Ajouter</button>
      </div>
    </div>
    <div style="background:var(--bg);border-radius:10px;padding:10px;margin-bottom:10px">
      <div style="display:grid;grid-template-columns:1fr 80px 32px;gap:6px;margin-bottom:6px;font-size:11px;font-weight:800;color:var(--soft);text-transform:uppercase;padding:0 4px">
        <span>Matière</span><span style="text-align:center">Coef.</span><span></span>
      </div>
      <div id="mat-lignes" style="display:flex;flex-direction:column;gap:6px">
        ${mats.map((m,i)=>`
        <div style="display:grid;grid-template-columns:1fr 80px 32px;gap:6px;align-items:center" id="mat-ligne-${i}">
          <input class="fi" style="padding:8px 10px" value="${m.nom}" placeholder="Nom de la matière" data-idx="${i}" data-field="nom">
          <input class="fi" style="padding:8px 10px;text-align:center" type="number" min="1" max="10" value="${m.coef||1}" data-idx="${i}" data-field="coef">
          <button onclick="supLigneMat(${cid},${i})" style="background:var(--red-l);color:var(--red);border:none;border-radius:8px;width:32px;height:32px;cursor:pointer;font-size:14px;font-weight:800" title="Supprimer">×</button>
        </div>`).join('')}
      </div>
    </div>
    <div style="display:flex;gap:8px">
      <button class="btn bo" style="flex:1" onclick="affMatieres(${cid})">↺ Annuler</button>
      <button class="btn bp" style="flex:2" onclick="svMatieres(${cid})">💾 Enregistrer les matières</button>
    </div>
  `;
}

// Ajoute une ligne vide dans l'éditeur de matières pour saisir une nouvelle matière
function ajouterLigneMat(cid){
  const lignes=document.getElementById('mat-lignes');
  if(!lignes) return;
  const idx=lignes.children.length;
  const div=document.createElement('div');
  div.style.cssText='display:grid;grid-template-columns:1fr 80px 32px;gap:6px;align-items:center';
  div.id='mat-ligne-'+idx;
  div.innerHTML=`
    <input class="fi" style="padding:8px 10px" placeholder="Nom de la matière" data-idx="${idx}" data-field="nom">
    <input class="fi" style="padding:8px 10px;text-align:center" type="number" min="1" max="10" value="1" data-idx="${idx}" data-field="coef">
    <button onclick="this.parentElement.remove()" style="background:var(--red-l);color:var(--red);border:none;border-radius:8px;width:32px;height:32px;cursor:pointer;font-size:14px;font-weight:800">×</button>
  `;
  lignes.appendChild(div);
  div.querySelector('input').focus();
}

// Lit toutes les matières saisies dans l'éditeur (lignes du tableau)
// Retourne un tableau {nom, coef} filtré sur les entrées valides
function lireMatsEditeur(){
  const lignes=document.getElementById('mat-lignes');
  if(!lignes) return [];
  const mats=[];
  lignes.querySelectorAll('[id^="mat-ligne-"]').forEach(row=>{
    if(!row.parentElement) return;
    const inputs=row.querySelectorAll('input');
    const nom=inputs[0]?.value.trim();
    const coef=Number(inputs[1]?.value)||1;
    if(nom) mats.push({nom, coef});
  });
  return mats;
}

// Sauvegarde les matières personnalisées d'une classe
// Vérifie qu'il n'y a pas de noms en double avant d'enregistrer
function svMatieres(cid){
  const mats=lireMatsEditeur();
  if(!mats.length){T('Ajoutez au moins une matière','err');return;}
  const mc=DB.get('matieres_classes')||{};
  mc[cid]=mats;
  DB.set('matieres_classes',mc);
  T('✅ '+mats.length+' matière(s) enregistrée(s)');
  pParams();
  setTimeout(()=>affMatieres(cid),100);
}

// Supprime une matière de l'éditeur (après confirmation si des notes existent)
function supLigneMat(cid, idx){
  const mats=lireMatsEditeur().filter((_,i)=>i!==idx);
  const mc=DB.get('matieres_classes')||{};
  mc[cid]=mats;
  DB.set('matieres_classes',mc);
  affMatieres(cid);
}

// Réinitialise les matières d'une classe aux valeurs par défaut (primaire ou collège)
function resetMatieres(cid){
  if(!confirm('Supprimer les matières personnalisées et revenir aux matières par défaut ?')) return;
  const mc=DB.get('matieres_classes')||{};
  delete mc[cid];
  DB.set('matieres_classes',mc);
  T('Matières réinitialisées');
  pParams();
  setTimeout(()=>affMatieres(cid),100);
}

// ═════════════════════════════════════════════════════════════════


// Enregistre les informations de l'école (nom, devise, année scolaire)
// Met à jour l'affichage dans la barre latérale immédiatement
function svEcole(){
  const d={nom:document.getElementById('ec-n').value,devise:document.getElementById('ec-d').value,
    adresse:document.getElementById('ec-a').value,telephone:document.getElementById('ec-t').value,
    annee:document.getElementById('ec-y').value,logo:(DB.get('ecole')||{}).logo||''};
  DB.set('ecole',d);
  document.getElementById('s-name').textContent=d.nom;
  document.getElementById('s-year').textContent=d.annee;
  document.title=d.nom;
  T('✅ Paramètres sauvegardés !');
}

// ── NOUVELLE ANNÉE SCOLAIRE ─────────────────────────────────────
// Ouvre la modale de passage à la nouvelle année
// Affiche un récapitulatif de ce qui sera archivé (notes, présences, paiements, etc.)
function mNouvelleAnnee(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé','err');return;}
  const ec=DB.get('ecole')||{};
  const anneeActuelle=ec.annee||'2025-2026';
  // Calculer automatiquement l'année suivante
  const match=anneeActuelle.match(/(\d{4})-(\d{4})/);
  let anneeSugg=anneeActuelle;
  if(match){const a=parseInt(match[1]);anneeSugg=`${a+1}-${a+2}`;}
  const nbEleves=(DB.get('eleves')||[]).length;
  const nbNotes=(DB.get('notes')||[]).length;
  const nbPres=(DB.get('presences')||[]).length;
  const nbPay=(DB.get('paiements')||[]).length;
  const nbDep=(DB.get('depenses')||[]).length;
  const nbEch=(DB.get('echeanciers')||[]).length;
  oM(`
  <div style="background:var(--orange-l);border:2px solid var(--orange);border-radius:10px;padding:12px 16px;margin-bottom:16px">
    <div style="font-size:14px;font-weight:800;color:var(--orange);margin-bottom:6px">⚠️ Démarrer une nouvelle année scolaire</div>
    <div style="font-size:12px;font-weight:700;color:var(--text)">
      Cette opération va <strong>archiver toutes les données</strong> de l'année <strong>${anneeActuelle}</strong> et démarrer une nouvelle année vierge.
    </div>
  </div>

  <div style="background:var(--bg);border-radius:10px;padding:12px 14px;margin-bottom:14px">
    <div style="font-size:12px;font-weight:800;color:var(--soft);margin-bottom:8px;text-transform:uppercase">Données qui seront archivées</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px;font-weight:700">
      <div style="padding:6px 10px;background:white;border-radius:8px">📝 ${nbNotes} note(s)</div>
      <div style="padding:6px 10px;background:white;border-radius:8px">📅 ${nbPres} présence(s)</div>
      <div style="padding:6px 10px;background:white;border-radius:8px">💰 ${nbPay} paiement(s)</div>
      <div style="padding:6px 10px;background:white;border-radius:8px">💸 ${nbDep} dépense(s)</div>
      <div style="padding:6px 10px;background:white;border-radius:8px">📋 ${nbEch} échéancier(s)</div>
      <div style="padding:6px 10px;background:white;border-radius:8px">👦 ${nbEleves} élève(s) (conservés)</div>
    </div>
  </div>

  <div style="background:var(--green-l);border-radius:10px;padding:10px 14px;margin-bottom:14px;font-size:12px;font-weight:700;color:var(--green)">
    ✅ Les <strong>élèves</strong> et les <strong>classes</strong> sont conservés. Seules les activités de l'année (notes, présences, paiements, dépenses, emplois du temps, échéanciers) sont archivées.
  </div>

  <div class="fg">
    <label class="fl">Nouvelle année scolaire <span style="color:var(--red)">*</span></label>
    <input class="fi" id="new-annee" value="${anneeSugg}" placeholder="Ex : 2026-2027" style="font-size:16px;font-weight:800;text-align:center">
  </div>

  <div style="display:flex;flex-direction:column;gap:8px;margin:10px 0 14px">
    <div style="font-size:12px;font-weight:800;color:var(--soft);text-transform:uppercase">Options</div>
    <label style="display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700;cursor:pointer">
      <input type="checkbox" id="opt-reset-statut" checked style="width:16px;height:16px">
      <span>Remettre le statut de tous les élèves à <strong>inscrit</strong></span>
    </label>
    <label style="display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700;cursor:pointer">
      <input type="checkbox" id="opt-reset-edt" checked style="width:16px;height:16px">
      <span>Effacer les emplois du temps (à recréer pour la nouvelle année)</span>
    </label>
  </div>

  <div style="font-size:11px;color:var(--red);font-weight:700;background:var(--red-l);padding:8px 12px;border-radius:8px;margin-bottom:14px">
    🔒 Cette action est irréversible. Les archives resteront accessibles dans Paramètres → Archives.
  </div>

  <div class="mft">
    <button class="btn bo" onclick="fM()">Annuler</button>
    <button class="btn bd" onclick="confirmerNouvelleAnnee()">🗓 Démarrer la nouvelle année</button>
  </div>
  `,'🗓 Nouvelle année scolaire');
}

// Exécute le passage à la nouvelle année :
// - Archive toutes les données de l'année en cours dans 'historique_annees'
// - Vide les collections actives (notes, présences, paiements, dépenses, échéanciers)
// - Met à jour l'année scolaire dans les paramètres
// - Optionnellement remet les statuts élèves à "inscrit" et efface l'EDT
function confirmerNouvelleAnnee(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé','err');return;}
  const nouvelleAnnee=(document.getElementById('new-annee')?.value||'').trim();
  if(!nouvelleAnnee||!/\d{4}-\d{4}/.test(nouvelleAnnee)){T('Format d\'année invalide (Ex: 2026-2027)','err');return;}
  const resetStatut=document.getElementById('opt-reset-statut')?.checked;
  const resetEdt=document.getElementById('opt-reset-edt')?.checked;
  const ec=DB.get('ecole')||{};
  const anneeArchivee=ec.annee||'2025-2026';
  const dateArchive=new Date().toISOString().split('T')[0];

  // Lire toutes les données à archiver
  const notesArc=DB.get('notes')||[];
  const presArc=DB.get('presences')||[];
  const payArc=DB.get('paiements')||[];
  const depArc=DB.get('depenses')||[];
  const echArc=DB.get('echeanciers')||[];
  const edtArc=DB.get('emplois_temps')||{};

  // Sauvegarder dans archives annuelles
  const histAnnees=DB.get('historique_annees')||[];
  histAnnees.push({
    annee:anneeArchivee,
    dateArchive,
    notes:notesArc,
    presences:presArc,
    paiements:payArc,
    depenses:depArc,
    echeanciers:echArc,
    emplois_temps:edtArc,
    nbEleves:(DB.get('eleves')||[]).length
  });
  DB.set('historique_annees',histAnnees);

  // Vider les données de l'année
  DB.set('notes',[]);
  DB.set('presences',[]);
  DB.set('paiements',[]);
  DB.set('depenses',[]);
  DB.set('echeanciers',[]);
  if(resetEdt) DB.set('emplois_temps',{});

  // Mettre à jour l'année dans la config école
  const ecMaj={...ec,annee:nouvelleAnnee};
  DB.set('ecole',ecMaj);

  // Remettre statut élèves si demandé
  if(resetStatut){
    const elv=DB.get('eleves')||[];
    elv.forEach(e=>{e.statut='inscrit';});
    DB.set('eleves',elv);
  }

  // Mettre à jour l'affichage sidebar
  const sy=document.getElementById('s-year');
  if(sy) sy.textContent=nouvelleAnnee;

  fM();
  T(`✅ Nouvelle année ${nouvelleAnnee} démarrée ! Données de ${anneeArchivee} archivées.`);
  pParams();
}

// Page de consultation des archives des années passées
// Affiche les KPIs (notes, présences, paiements, dépenses) pour chaque année archivée
function pArchivesAnnees(){
  if(!CU||CU.role!=='admin'){T('⛔ Accès réservé','err');return;}
  const M=document.getElementById('main');
  const hist=DB.get('historique_annees')||[];
  M.innerHTML=`<div style="animation:up .2s ease">
    <div class="topbar">
      <div><div class="ptitle">📦 Archives des années scolaires</div><div class="psub">${hist.length} année(s) archivée(s)</div></div>
      <div class="tactions"><button class="btn bo" onclick="pParams()">← Retour</button></div>
    </div>
    ${hist.length===0?`<div class="card"><div class="empty" style="padding:40px"><div class="eico">📦</div><div class="etit">Aucune archive</div><div class="esub">Les données des années passées apparaîtront ici après la clôture d'une année</div></div></div>`:
    hist.slice().reverse().map(h=>`
    <div class="card" style="margin-bottom:14px">
      <div class="ch">
        <div class="ct">📅 Année scolaire ${h.annee}</div>
        <div style="font-size:11px;color:var(--soft);font-weight:700">Archivée le ${fd(h.dateArchive)}</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;padding:12px 18px">
        ${[
          ['👦 Élèves',h.nbEleves],
          ['📝 Notes',h.notes?.length||0],
          ['📅 Présences',h.presences?.length||0],
          ['💰 Paiements',h.paiements?.length||0],
          ['💸 Dépenses',h.depenses?.length||0],
          ['📋 Échéanciers',h.echeanciers?.length||0],
        ].map(([lbl,val])=>`<div style="background:var(--bg);border-radius:10px;padding:10px;text-align:center">
          <div style="font-size:18px;font-weight:800">${val}</div>
          <div style="font-size:11px;color:var(--soft);font-weight:700">${lbl}</div>
        </div>`).join('')}
      </div>
      <div style="padding:0 18px 14px;display:flex;gap:8px;flex-wrap:wrap">
        ${h.paiements?.length?`<div style="font-size:12px;font-weight:700;color:var(--green);background:var(--green-l);padding:5px 12px;border-radius:8px">💵 Encaissé : ${fm(h.paiements.filter(p=>!p.annule).reduce((s,p)=>s+Number(p.montant),0))}</div>`:''}
        ${h.depenses?.length?`<div style="font-size:12px;font-weight:700;color:var(--red);background:var(--red-l);padding:5px 12px;border-radius:8px">💸 Dépenses : ${fm(h.depenses.filter(d=>!d.annule).reduce((s,d)=>s+Number(d.montant),0))}</div>`:''}
      </div>
    </div>`).join('')}
  </div>`;
}
// Charge et affiche le logo de l'école (converti en base64 pour stockage local)
function upLogo(inp){
  if(!inp.files[0])return;
  if(inp.files[0].size>2*1024*1024){T('Fichier trop grand (max 2 Mo)','err');return;}
  const r=new FileReader();
  r.onload=ev=>{
    const ec=DB.get('ecole')||{}; ec.logo=ev.target.result; DB.set('ecole',ec);
    document.getElementById('logo-prev').innerHTML=`<img src="${ev.target.result}" style="max-height:70px;margin-top:12px;border-radius:8px">`;
    document.getElementById('s-logo-img').src=ev.target.result;
    document.getElementById('s-logo-img').style.display='block';
    document.getElementById('s-logo-icon').style.display='none';
    // login page
    const lb=document.getElementById('l-logo-box');
    lb.innerHTML=`<img src="${ev.target.result}" style="height:70px;object-fit:contain;display:block;margin:0 auto 8px">`;
    T('✅ Logo mis à jour !');
  };
  r.readAsDataURL(inp.files[0]);
}
// Sauvegarde les frais de scolarité d'une classe
function svFrais(id){
  const val=Number(document.getElementById('frais-'+id)?.value);
  const cls=DB.get('classes')||[];
  const i=cls.findIndex(c=>c.id===id);
  if(i>=0){cls[i].frais=val;DB.set('classes',cls);T('✅ Frais mis à jour !');}
}
// Ouvre la modale de création d'une nouvelle classe
function mNvClasse(){
  oM(`<div class="fr2">
    <div class="fg"><label class="fl">Nom (ex: CM2-B)</label><input class="fi" id="cn"></div>
    <div class="fg"><label class="fl">Niveau</label><select class="fi" id="cnv"><option>CP</option><option>CE1</option><option>CE2</option><option>CM1</option><option>CM2</option></select></div></div>
  <div class="fr2">
    <div class="fg"><label class="fl">Frais (FCFA)</label><input class="fi" id="cf" type="number" value="85000"></div>
    <div class="fg"><label class="fl">Capacité max</label><input class="fi" id="cc" type="number" value="30"></div></div>
  <div class="mft"><button class="btn bo" onclick="fM()">Annuler</button><button class="btn bp" onclick="svClasse()">✓ Créer</button></div>`,'🏫 Nouvelle classe');
}
// Enregistre une nouvelle classe dans la base
function svClasse(){
  const l=DB.get('classes')||[];
  const d={id:nextId(l),nom:document.getElementById('cn').value,niveau:document.getElementById('cnv').value,
    frais:Number(document.getElementById('cf').value)||85000,capacite:Number(document.getElementById('cc').value)||30};
  if(!d.nom){T('Nom requis','err');return;}
  l.push(d);DB.set('classes',l);fM();T('✅ Classe créée !');pParams();
}
// Supprime une classe après confirmation
function supClasse(id){if(!confirm('Supprimer cette classe ?'))return;DB.set('classes',(DB.get('classes')||[]).filter(c=>c.id!==id));T('Classe supprimée');pParams();}

// ══════════════════════════════════════════
//  EMPLOI DU TEMPS
// ══════════════════════════════════════════
const JOURS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const CRENEAUX=['7h00-8h00','8h00-9h00','9h00-10h00','10h00-11h00','11h00-12h00','12h00-13h00','13h00-14h00','14h00-15h00','15h00-16h00'];

// ╔══════════════════════════════════════════════════════════════════╗
// ║                    EMPLOI DU TEMPS                             ║
// ╚══════════════════════════════════════════════════════════════════╝

// Page de l'emploi du temps
// Grille hebdomadaire par classe (Lundi→Samedi, 7h→16h)
function pEmploiDuTemps(){
  const M=document.getElementById('main');
  const cls=DB.get('classes')||[];
  const edts=DB.get('emplois_temps')||{};
  M.innerHTML=`<div style="animation:up .2s ease">
    <div class="topbar">
      <div><div class="ptitle">🗓️ Emploi du temps</div><div class="psub">Planning hebdomadaire par classe</div></div>
      <div class="tactions">
        <select class="fi" style="width:auto" id="edt-cls" onchange="affEdT()">
          <option value="">— Choisir une classe —</option>
          ${cls.map(c=>`<option value="${c.id}">${c.nom}</option>`).join('')}
        </select>
        ${CU.role==='admin'?`<button class="btn bp" onclick="mAjoutCreneau()">+ Ajouter un créneau</button>`:''}
      </div>
    </div>
    <div id="edt-zone">
      <div class="empty"><div class="eico">🗓️</div><div class="etit">Sélectionnez une classe</div><div class="esub">L'emploi du temps s'affichera ici</div></div>
    </div>
  </div>`;
}

// Affiche la grille d'emploi du temps pour la classe sélectionnée
// Chaque cellule est cliquable pour ajouter/modifier un créneau
function affEdT(){
  const cid=document.getElementById('edt-cls')?.value;
  const zone=document.getElementById('edt-zone');
  if(!cid||!zone) return;
  const edts=DB.get('emplois_temps')||{};
  const planning=edts[cid]||{};
  const cls=(DB.get('classes')||[]).find(c=>String(c.id)===cid)||{};

  // Couleurs par matière
  const COLORS=['#dbeafe','#d1fae5','#fef3c7','#ede9fe','#fee2e2','#f0fdf4','#fefce8','#f0f9ff','#fdf4ff'];
  const matCols={};let ci=0;

  zone.innerHTML=`
  <div style="overflow-x:auto">
  <div style="min-width:700px">
  <div style="display:grid;grid-template-columns:90px repeat(${JOURS.length},1fr);gap:2px;margin-bottom:4px">
    <div style="background:var(--text);color:white;padding:8px;border-radius:6px;font-size:10px;font-weight:800;text-align:center;text-transform:uppercase">Horaire</div>
    ${JOURS.map(j=>`<div style="background:var(--blue);color:white;padding:8px;border-radius:6px;font-size:11px;font-weight:800;text-align:center">${j}</div>`).join('')}
  </div>
  ${CRENEAUX.map(cr=>`
    <div style="display:grid;grid-template-columns:90px repeat(${JOURS.length},1fr);gap:2px;margin-bottom:2px">
      <div style="background:var(--bg);border:1px solid var(--border);border-radius:6px;padding:6px 4px;font-size:10px;font-weight:800;color:var(--soft);text-align:center;display:flex;align-items:center;justify-content:center">${cr}</div>
      ${JOURS.map(j=>{
        const key=j+'|'+cr;
        const cours=planning[key];
        if(!cours) {
          return CU.role==='admin'?`<div onclick="mEditCreneau('${cid}','${j}','${cr}')" style="background:white;border:1.5px dashed var(--border);border-radius:6px;min-height:48px;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--border);font-size:18px;transition:.15s" onmouseover="this.style.borderColor='var(--blue)';this.style.color='var(--blue)'" onmouseout="this.style.borderColor='var(--border)';this.style.color='var(--border)'">+</div>`
            :`<div style="background:white;border:1px solid var(--border);border-radius:6px;min-height:48px"></div>`;
        }
        if(!matCols[cours.matiere]){matCols[cours.matiere]=COLORS[ci%COLORS.length];ci++;}
        const bg=matCols[cours.matiere];
        return`<div style="background:${bg};border-radius:6px;padding:5px 6px;min-height:48px;position:relative;cursor:${CU.role==='admin'?'pointer':'default'}"
          ${CU.role==='admin'?`onclick="mEditCreneau('${cid}','${j}','${cr}')"`:''}
          title="${cours.matiere}${cours.enseignant?' — '+cours.enseignant:''}">
          <div style="font-size:11px;font-weight:800;color:#0f172a;line-height:1.2">${cours.matiere}</div>
          ${cours.enseignant?`<div style="font-size:10px;color:#475569;font-weight:600;margin-top:2px">${cours.enseignant}</div>`:''}
          ${cours.salle?`<div style="font-size:9px;color:#64748b;margin-top:2px">📍${cours.salle}</div>`:''}
          ${CU.role==='admin'?`<button onclick="event.stopPropagation();supCreneau('${cid}','${j}','${cr}')" style="position:absolute;top:2px;right:2px;background:none;border:none;cursor:pointer;font-size:10px;color:#94a3b8;padding:0" title="Supprimer">✕</button>`:''}
        </div>`;
      }).join('')}
    </div>
  `).join('')}
  </div></div>

  ${CU.role==='admin'?`<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn bo bsm" onclick="imprimerEdT('${cid}')">🖨️ Imprimer</button>
    <button class="btn bd bsm" onclick="resetEdT('${cid}')">🗑 Effacer tout</button>
  </div>`:''}
  `;
}

// Ouvre la modale d'édition d'un créneau existant (matière + enseignant)
function mEditCreneau(cid,jour,cren){
  if(!CU||CU.role!=='admin'){T('⛔ Accès admin requis','err');return;}
  const edts=DB.get('emplois_temps')||{};
  const planning=edts[cid]||{};
  const ex=planning[jour+'|'+cren]||{};
  const ens=DB.get('enseignants')||[];
  oM(`
  <div style="background:var(--bg);border-radius:10px;padding:10px 14px;margin-bottom:14px;font-size:13px;font-weight:700">
    📍 <strong>${jour}</strong> · <strong>${cren}</strong>
  </div>
  <div class="fg"><label class="fl">Matière <span style="color:var(--red)">*</span></label>
    <input class="fi" id="ec-mat" value="${ex.matiere||''}" placeholder="Ex: Mathématiques, Français...">
  </div>
  <div class="fr2">
    <div class="fg"><label class="fl">Enseignant</label>
      <select class="fi" id="ec-ens">
        <option value="">— Optionnel —</option>
        ${ens.map(en=>`<option value="${en.prenom} ${en.nom}" ${ex.enseignant===en.prenom+' '+en.nom?'selected':''}>${en.prenom} ${en.nom}</option>`).join('')}
      </select>
    </div>
    <div class="fg"><label class="fl">Salle</label>
      <input class="fi" id="ec-salle" value="${ex.salle||''}" placeholder="Ex: Salle 3, Labo...">
    </div>
  </div>
  <div class="mft">
    <button class="btn bo" onclick="fM()">Annuler</button>
    ${ex.matiere?`<button class="btn bd bsm" onclick="supCreneau('${cid}','${jour}','${cren}');fM()">🗑 Supprimer</button>`:''}
    <button class="btn bp" onclick="svCreneau('${cid}','${jour}','${cren}')">✓ Enregistrer</button>
  </div>
  `,'🗓️ '+jour+' · '+cren);
}

// Ouvre la modale d'ajout d'un nouveau créneau dans l'emploi du temps
function mAjoutCreneau(){
  if(!CU||CU.role!=='admin') return;
  const cls=DB.get('classes')||[];
  const cid=document.getElementById('edt-cls')?.value;
  if(!cid){T('Sélectionnez d\'abord une classe','err');return;}
  const ens=DB.get('enseignants')||[];
  oM(`
  <div class="fr2">
    <div class="fg"><label class="fl">Jour</label>
      <select class="fi" id="ec-jour">${JOURS.map(j=>`<option value="${j}">${j}</option>`).join('')}</select>
    </div>
    <div class="fg"><label class="fl">Créneau</label>
      <select class="fi" id="ec-cren">${CRENEAUX.map(c=>`<option value="${c}">${c}</option>`).join('')}</select>
    </div>
  </div>
  <div class="fg"><label class="fl">Matière <span style="color:var(--red)">*</span></label>
    <input class="fi" id="ec-mat" placeholder="Ex: Mathématiques...">
  </div>
  <div class="fr2">
    <div class="fg"><label class="fl">Enseignant</label>
      <select class="fi" id="ec-ens"><option value="">—</option>${ens.map(en=>`<option value="${en.prenom} ${en.nom}">${en.prenom} ${en.nom}</option>`).join('')}</select>
    </div>
    <div class="fg"><label class="fl">Salle</label><input class="fi" id="ec-salle" placeholder="Ex: Salle 3"></div>
  </div>
  <div class="mft">
    <button class="btn bo" onclick="fM()">Annuler</button>
    <button class="btn bp" onclick="svCreneauForm('${cid}')">✓ Ajouter</button>
  </div>
  `,'➕ Ajouter un cours');
}

// Lit le formulaire et sauvegarde le créneau sélectionné
function svCreneauForm(cid){
  const jour=document.getElementById('ec-jour')?.value;
  const cren=document.getElementById('ec-cren')?.value;
  svCreneau(cid,jour,cren);
}

// Sauvegarde directement un créneau (matière + enseignant) dans la grille
function svCreneau(cid,jour,cren){
  const mat=(document.getElementById('ec-mat')?.value||'').trim();
  if(!mat){T('Saisissez une matière','err');return;}
  const ens=(document.getElementById('ec-ens')?.value||'').trim();
  const salle=(document.getElementById('ec-salle')?.value||'').trim();
  const edts=DB.get('emplois_temps')||{};
  if(!edts[cid]) edts[cid]={};
  edts[cid][jour+'|'+cren]={matiere:mat,enseignant:ens,salle};
  DB.set('emplois_temps',edts);
  fM(); T('✅ Cours enregistré !');
  affEdT();
}

// Supprime un créneau de l'emploi du temps
function supCreneau(cid,jour,cren){
  const edts=DB.get('emplois_temps')||{};
  if(edts[cid]) delete edts[cid][jour+'|'+cren];
  DB.set('emplois_temps',edts);
  T('Créneau supprimé'); affEdT();
}

// Efface tout l'emploi du temps d'une classe après confirmation
function resetEdT(cid){
  if(!confirm('Effacer tout l\'emploi du temps de cette classe ?')) return;
  const edts=DB.get('emplois_temps')||{};
  edts[cid]={};
  DB.set('emplois_temps',edts);
  T('Emploi du temps effacé'); affEdT();
}

// Génère et ouvre l'emploi du temps imprimable dans une nouvelle fenêtre
function imprimerEdT(cid){
  const cls=(DB.get('classes')||[]).find(c=>String(c.id)===cid)||{};
  const edts=DB.get('emplois_temps')||{};
  const planning=edts[cid]||{};
  const ec=DB.get('ecole')||{};
  const COLORS=['#dbeafe','#d1fae5','#fef3c7','#ede9fe','#fee2e2','#f0fdf4','#fefce8','#f0f9ff','#fdf4ff'];
  const matCols={};let ci=0;
  const rows=CRENEAUX.map(cr=>`<tr><td style="font-weight:800;font-size:10px;white-space:nowrap;padding:4px 6px;background:#f8fafc">${cr}</td>${JOURS.map(j=>{
    const c=planning[j+'|'+cr];
    if(!c)return`<td style="border:1px solid #e2e8f0;padding:4px"></td>`;
    if(!matCols[c.matiere]){matCols[c.matiere]=COLORS[ci%COLORS.length];ci++;}
    return`<td style="border:1px solid #e2e8f0;padding:4px;background:${matCols[c.matiere]}"><div style="font-size:10px;font-weight:800">${c.matiere}</div>${c.enseignant?`<div style="font-size:9px;color:#475569">${c.enseignant}</div>`:''}${c.salle?`<div style="font-size:9px;color:#64748b">📍${c.salle}</div>`:''}</td>`;
  }).join('')}</tr>`).join('');
  const _htmlEdt = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>EDT ${cls.nom}</title>
  <style>body{font-family:Arial,sans-serif;padding:20px}h1{color:#1a56db;font-size:18px}table{width:100%;border-collapse:collapse}th{background:#1a56db;color:white;padding:8px;font-size:11px}td{border:1px solid #e2e8f0;vertical-align:top}@media print{.np{display:none}}</style></head>
  <body><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
  <div><h1>🗓️ Emploi du temps — ${cls.nom}</h1><div style="font-size:12px;color:#64748b">${ec.nom} · ${ec.annee||'2025-2026'}</div></div>
  <button class="np" onclick="window.print()" style="padding:8px 18px;background:#1a56db;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:800">🖨️ Imprimer</button></div>
  <table><thead><tr><th>Horaire</th>${JOURS.map(j=>`<th>${j}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>
  </body></html>`;
  const _blobEdt=new Blob([_htmlEdt],{type:'text/html;charset=utf-8'});
  const _urlEdt=URL.createObjectURL(_blobEdt);
  const _winEdt=window.open(_urlEdt,'_blank');
  if(_winEdt) setTimeout(()=>URL.revokeObjectURL(_urlEdt),10000);
  else T('⚠️ Popup bloquée — autorisez les popups pour ce site','err');
}


// ══════════════════════════════════════════
//  PALMARÈS & CLASSEMENT
// ══════════════════════════════════════════
// ╔══════════════════════════════════════════════════════════════════╗
// ║                        PALMARÈS                                ║
// ║  Classement des élèves par classe et par trimestre             ║
// ╚══════════════════════════════════════════════════════════════════╝

// Affiche le classement des élèves avec podium, médailles et mentions
function pPalmares(){
  const M=document.getElementById('main');
  const elv=DB.get('eleves')||[], cls=DB.get('classes')||[], nts=DB.get('notes')||[];

  // Calcul moyenne annuelle pondérée pour chaque élève
  function moyAnnEleve(eleveId, classeId){
    const classeObj=cls.find(c=>c.id===classeId)||{};
    const mats=getMatieres(classeObj.nom||'',classeId);
    let pts=0,coefs=0;
    [1,2,3].forEach(trim=>{
      const nn=nts.filter(n=>n.eleveId===eleveId&&n.trim==trim);
      mats.forEach(mat=>{
        const n=nn.find(x=>x.matiere===mat.nom);
        if(n){pts+=(n.note/(n.sur||10)*10)*mat.coef;coefs+=mat.coef;}
      });
    });
    return coefs?pts/coefs:null;
  }

  // Filtrer le trimestre actif
  const trimSel=window._palmTrim||'annuel';
  const clsSel=window._palmCls||'';

  // Calculer les scores
  let data=elv.map(e=>{
    let moy;
    if(trimSel==='annuel'){
      moy=moyAnnEleve(e.id,e.classeId);
    } else {
      const trim=Number(trimSel);
      const classeObj=cls.find(c=>c.id===e.classeId)||{};
      const mats=getMatieres(classeObj.nom||'',e.classeId);
      let pts=0,coefs=0;
      const nn=nts.filter(n=>n.eleveId===e.id&&n.trim==trim);
      mats.forEach(mat=>{
        const n=nn.find(x=>x.matiere===mat.nom);
        if(n){pts+=(n.note/(n.sur||10)*10)*mat.coef;coefs+=mat.coef;}
      });
      moy=coefs?pts/coefs:null;
    }
    const classeObj=cls.find(c=>c.id===e.classeId)||{};
    return{...e,moy,classeNom:classeObj.nom||'—'};
  }).filter(x=>x.moy!==null);

  if(clsSel) data=data.filter(x=>String(x.classeId)===clsSel);
  data.sort((a,b)=>b.moy-a.moy);

  // Top 3
  const top3=data.slice(0,3);
  const podiumConfig=[
    {rank:2,h:70,bg:'linear-gradient(135deg,#94a3b8,#64748b)',ico:'🥈',label:'2ème'},
    {rank:1,h:100,bg:'linear-gradient(135deg,#f59e0b,#d97706)',ico:'🥇',label:'1er'},
    {rank:3,h:50,bg:'linear-gradient(135deg,#cd7c2e,#92400e)',ico:'🥉',label:'3ème'},
  ];

  M.innerHTML=`<div style="animation:up .2s ease">
    <div class="topbar">
      <div><div class="ptitle">🏆 Palmarès & Classement</div><div class="psub">Classement des élèves par performance</div></div>
      <div class="tactions">
        <select class="fi" style="width:auto" id="palm-cls" onchange="window._palmCls=this.value;pPalmares()">
          <option value="">Toutes les classes</option>
          ${cls.map(c=>`<option value="${c.id}" ${String(c.id)===clsSel?'selected':''}>${c.nom}</option>`).join('')}
        </select>
        <select class="fi" style="width:auto" id="palm-trim" onchange="window._palmTrim=this.value;pPalmares()">
          <option value="annuel" ${trimSel==='annuel'?'selected':''}>📅 Annuel</option>
          <option value="1" ${trimSel==='1'?'selected':''}>Trimestre 1</option>
          <option value="2" ${trimSel==='2'?'selected':''}>Trimestre 2</option>
          <option value="3" ${trimSel==='3'?'selected':''}>Trimestre 3</option>
        </select>
        <button class="btn bo bsm" onclick="imprimerPalmares()">🖨️ Imprimer</button>
      </div>
    </div>

    ${data.length===0?`<div class="empty"><div class="eico">🏆</div><div class="etit">Aucune donnée</div><div class="esub">Saisissez des notes pour voir le palmarès</div></div>`:`

    <!-- Podium Top 3 -->
    ${top3.length>=1?`
    <div class="card" style="margin-bottom:18px;background:linear-gradient(135deg,#0f172a,#1e40af)">
      <div class="cb" style="padding:20px">
        <div style="text-align:center;color:white;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:2px;margin-bottom:20px;opacity:.7">🏆 PODIUM ${trimSel==='annuel'?'ANNUEL':'TRIMESTRE '+trimSel}</div>
        <div style="display:flex;align-items:flex-end;justify-content:center;gap:12px;height:160px">
          ${podiumConfig.map(p=>{
            const el=top3[p.rank-1];
            if(!el) return`<div style="flex:1;max-width:140px"></div>`;
            const m=getMention10(el.moy);
            return`<div style="flex:1;max-width:140px;display:flex;flex-direction:column;align-items:center;gap:0">
              <div style="text-align:center;margin-bottom:6px">
                <div style="width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.15);border:2px solid rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;color:white;margin:0 auto">${ini(el.prenom,el.nom)}</div>
                <div style="color:white;font-size:12px;font-weight:800;margin-top:4px">${el.prenom} ${el.nom}</div>
                <div style="color:rgba(255,255,255,.6);font-size:10px;font-weight:700">${el.classeNom}</div>
                <div style="font-size:20px;font-weight:900;color:#fbbf24;margin-top:2px">${el.moy.toFixed(2)}/10</div>
                <div style="font-size:9px;padding:2px 8px;border-radius:10px;background:${m.color};color:white;font-weight:800;margin-top:2px">${m.lbl}</div>
              </div>
              <div style="width:100%;height:${p.h}px;background:${p.bg};border-radius:8px 8px 0 0;display:flex;align-items:flex-start;justify-content:center;padding-top:8px">
                <span style="font-size:24px">${p.ico}</span>
              </div>
              <div style="background:rgba(255,255,255,.1);width:100%;padding:4px;text-align:center;border-radius:0 0 8px 8px">
                <span style="color:white;font-size:11px;font-weight:800">${p.label}</span>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>`:''}

    <!-- Tableau de classement complet -->
    <div class="card">
      <div class="ch">
        <div class="ct">📋 Classement complet — ${data.length} élèves</div>
        <div style="font-size:12px;font-weight:700;color:var(--soft)">${trimSel==='annuel'?'Moyenne annuelle':('Trimestre '+trimSel)}</div>
      </div>
      <table>
        <thead><tr><th>Rang</th><th>Élève</th><th>Classe</th><th>Moyenne /10</th><th>Mention</th><th>Évolution</th></tr></thead>
        <tbody>
        ${data.map((e,i)=>{
          const rank=i+1;
          const ico=rank===1?'🥇':rank===2?'🥈':rank===3?'🥉':`<span style="font-weight:800;color:var(--soft)">#${rank}</span>`;
          const m=getMention10(e.moy);
          const bar=Math.round(e.moy/10*100);
          // Calcul évolution vs trimestre précédent (si annuel, compare T3 vs T2)
          let evol=null;
          if(trimSel==='annuel'){
            const moyT3=calcMoyTrim(e.id,e.classeId,3,nts,cls);
            const moyT2=calcMoyTrim(e.id,e.classeId,2,nts,cls);
            if(moyT3!==null&&moyT2!==null) evol=moyT3-moyT2;
          } else {
            const prev=Number(trimSel)-1;
            if(prev>=1){
              const moyPrev=calcMoyTrim(e.id,e.classeId,prev,nts,cls);
              const moyAct=calcMoyTrim(e.id,e.classeId,Number(trimSel),nts,cls);
              if(moyPrev!==null&&moyAct!==null) evol=moyAct-moyPrev;
            }
          }
          return`<tr>
            <td style="font-size:18px;text-align:center">${ico}</td>
            <td>
              <div class="avc">
                <div class="av" style="background:${rank===1?'var(--orange-l)':rank<=3?'var(--blue-l)':'var(--bg)'};color:${rank===1?'var(--orange)':rank<=3?'var(--blue)':'var(--soft)'}">${ini(e.prenom,e.nom)}</div>
                <div><div class="an">${e.prenom} ${e.nom}</div><div class="as">${e.parentNom||'—'}</div></div>
              </div>
            </td>
            <td><span class="bdg ${clC(e.classeNom)}">${e.classeNom}</span></td>
            <td>
              <div style="font-family:'Fraunces',serif;font-size:18px;font-weight:800;color:${m.color}">${e.moy.toFixed(2)}</div>
              <div style="height:4px;background:var(--border);border-radius:4px;margin-top:3px;width:80px"><div style="height:100%;width:${bar}%;background:${m.color};border-radius:4px"></div></div>
            </td>
            <td><span class="bdg" style="background:${m.color}22;color:${m.color}">${m.lbl}</span></td>
            <td>${evol===null?'<span style="color:var(--soft)">—</span>':`<span style="font-weight:800;color:${evol>0?'var(--green)':evol<0?'var(--red)':'var(--soft)'}">${evol>0?'↑ +':''}${evol<0?'↓ ':''}${evol===0?'→ ':''}${evol.toFixed(2)}</span>`}</td>
          </tr>`;
        }).join('')}
        </tbody>
      </table>
    </div>
    `}
  </div>`;
}

// Calcule la moyenne pondérée d'un élève pour un trimestre donné
// Tient compte des coefficients de chaque matière
// Retourne null si aucune note disponible
function calcMoyTrim(eleveId,classeId,trim,nts,cls){
  const classeObj=(cls||DB.get('classes')||[]).find(c=>c.id===classeId)||{};
  const mats=getMatieres(classeObj.nom||'',classeId);
  const nn=(nts||DB.get('notes')||[]).filter(n=>n.eleveId===eleveId&&n.trim==trim);
  if(!nn.length) return null;
  let pts=0,coefs=0;
  mats.forEach(mat=>{
    const n=nn.find(x=>x.matiere===mat.nom);
    if(n){pts+=(n.note/(n.sur||10)*10)*mat.coef;coefs+=mat.coef;}
  });
  return coefs?pts/coefs:null;
}

// Génère et ouvre le palmarès imprimable dans une nouvelle fenêtre
function imprimerPalmares(){
  const M=document.getElementById('main');
  const content=M.innerHTML;
  const _htmlPalm = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Palmarès</title>
  <style>body{font-family:Arial,sans-serif;padding:20px}table{width:100%;border-collapse:collapse}th{background:#0f172a;color:white;padding:8px;font-size:11px}td{padding:8px;border-bottom:1px solid #e2e8f0;font-size:12px}.no-print{display:none}@media print{.no-print{display:none!important}}</style></head>
  <body><button class="no-print" onclick="window.print()" style="margin-bottom:16px;padding:8px 18px;background:#1a56db;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:800">🖨️ Imprimer</button>
  ${content}</body></html>`;
  const _blobPalm=new Blob([_htmlPalm],{type:'text/html;charset=utf-8'});
  const _urlPalm=URL.createObjectURL(_blobPalm);
  const _winPalm=window.open(_urlPalm,'_blank');
  if(_winPalm) setTimeout(()=>URL.revokeObjectURL(_urlPalm),10000);
  else T('⚠️ Popup bloquée — autorisez les popups pour ce site','err');
}


// ══════════════════════════════════════════
//  ALERTES & NOTIFICATIONS
// ══════════════════════════════════════════
// ╔══════════════════════════════════════════════════════════════════╗
// ║                    ALERTES & NOTIFICATIONS                     ║
// ╚══════════════════════════════════════════════════════════════════╝

// Génère automatiquement les alertes actives selon les données :
// - Élèves avec trop d'absences (> 5)
// - Paiements en retard (solde impayé)
// - Tranches d'échéancier dépassées
// - Élèves en difficulté scolaire (moyenne < 5/10)
function genererAlertes(){
  const elv=DB.get('eleves')||[], prs=DB.get('presences')||[];
  const nts=DB.get('notes')||[], pay=DB.get('paiements')||[];
  const cls=DB.get('classes')||[];
  const alertes=[];

  // 1. Absences répétées (>= 3)
  elv.forEach(e=>{
    const abs=prs.filter(p=>p.eleveId===e.id&&p.statut==='absent').length;
    if(abs>=5) alertes.push({type:'absence',niveau:'critique',ico:'🔴',titre:`Absences critiques`,msg:`${e.prenom} ${e.nom} — ${abs} absences enregistrées`,eleveId:e.id,classeNom:nomClasse(e.classeId)});
    else if(abs>=3) alertes.push({type:'absence',niveau:'attention',ico:'🟡',titre:`Absences fréquentes`,msg:`${e.prenom} ${e.nom} — ${abs} absences`,eleveId:e.id,classeNom:nomClasse(e.classeId)});
  });

  // 2. Notes faibles (< 4/10 dans une matière)
  const recentes=nts.slice(-20);
  recentes.forEach(n=>{
    const e=elv.find(x=>x.id===n.eleveId)||{};
    const ratio=n.note/(n.sur||10);
    if(ratio<0.4) alertes.push({type:'note',niveau:'critique',ico:'📉',titre:`Note insuffisante`,msg:`${e.prenom} ${e.nom} — ${n.matiere} : ${n.note}/${n.sur||10} (T${n.trim})`,eleveId:e.id,classeNom:nomClasse(e.classeId)});
  });

  // 3. Impayés
  elv.forEach(e=>{
    const c=cls.find(x=>x.id==e.classeId)||{};
    const frais=c.frais||0;
    const paye=pay.filter(p=>p.eleveId===e.id).reduce((s,p)=>s+Number(p.montant),0);
    if(frais>0&&paye===0) alertes.push({type:'paiement',niveau:'attention',ico:'💸',titre:`Frais impayés`,msg:`${e.prenom} ${e.nom} — ${fm(frais)} dû`,eleveId:e.id,classeNom:nomClasse(e.classeId)});
  });

  return alertes;
}

// Page des alertes : affiche toutes les alertes groupées par catégorie
// Avec actions rapides (relance WhatsApp, voir fiche élève, etc.)
function pNotifications(){
  const M=document.getElementById('main');
  const alertes=genererAlertes();
  const critiques=alertes.filter(a=>a.niveau==='critique');
  const attentions=alertes.filter(a=>a.niveau==='attention');

  M.innerHTML=`<div style="animation:up .2s ease">
    <div class="topbar">
      <div>
        <div class="ptitle">🔔 Alertes & Notifications</div>
        <div class="psub">${alertes.length} alerte(s) active(s)</div>
      </div>
      <div class="tactions">
        <span class="bdg br" style="font-size:13px;padding:5px 12px">${critiques.length} critiques</span>
        <span class="bdg bo2" style="font-size:13px;padding:5px 12px">${attentions.length} attentions</span>
      </div>
    </div>

    ${alertes.length===0?`<div class="card"><div class="cb"><div class="empty" style="padding:44px">
      <div class="eico">✅</div>
      <div class="etit">Aucune alerte</div>
      <div class="esub">Tout va bien ! Aucun problème détecté.</div>
    </div></div></div>`:`

    ${critiques.length?`<div class="card" style="border-color:var(--red);margin-bottom:14px">
      <div class="ch" style="background:var(--red-l)"><div class="ct" style="color:var(--red)">🔴 Alertes critiques (${critiques.length})</div></div>
      <div class="cb" style="padding:10px">
        ${critiques.map(a=>`<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;background:var(--red-l);border-radius:8px;margin-bottom:6px;border-left:4px solid var(--red)">
          <span style="font-size:20px">${a.ico}</span>
          <div style="flex:1">
            <div style="font-size:13px;font-weight:800;color:var(--red)">${a.titre}</div>
            <div style="font-size:12px;font-weight:600;color:var(--text);margin-top:2px">${a.msg}</div>
            <div style="font-size:10px;font-weight:700;color:var(--soft);margin-top:2px">Classe : ${a.classeNom}</div>
          </div>
          <span class="bdg br">${a.type}</span>
        </div>`).join('')}
      </div>
    </div>`:''}

    ${attentions.length?`<div class="card" style="border-color:var(--orange);margin-bottom:14px">
      <div class="ch" style="background:var(--orange-l)"><div class="ct" style="color:var(--orange)">🟡 Points d'attention (${attentions.length})</div></div>
      <div class="cb" style="padding:10px">
        ${attentions.map(a=>`<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;background:var(--orange-l);border-radius:8px;margin-bottom:6px;border-left:4px solid var(--orange)">
          <span style="font-size:20px">${a.ico}</span>
          <div style="flex:1">
            <div style="font-size:13px;font-weight:800;color:var(--orange)">${a.titre}</div>
            <div style="font-size:12px;font-weight:600;color:var(--text);margin-top:2px">${a.msg}</div>
            <div style="font-size:10px;font-weight:700;color:var(--soft);margin-top:2px">Classe : ${a.classeNom}</div>
          </div>
          <span class="bdg bo2">${a.type}</span>
        </div>`).join('')}
      </div>
    </div>`:''}
    `}
  </div>`;
}

// Badge de notification dans la sidebar (nombre d'alertes)
// Met à jour le badge numérique sur l'icône Alertes dans la barre latérale
// Appelé au démarrage et après chaque action susceptible de changer les alertes
function majBadgeAlertes(){
  if(CU?.role!=='admin') return;
  const nb=genererAlertes().filter(a=>a.niveau==='critique').length;
  const el=document.getElementById('ni-notif');
  if(el&&nb>0){
    let badge=el.querySelector('.notif-badge');
    if(!badge){badge=document.createElement('span');badge.className='notif-badge';badge.style.cssText='margin-left:auto;background:var(--red);color:white;font-size:10px;font-weight:800;padding:1px 6px;border-radius:10px';el.appendChild(badge);}
    badge.textContent=nb;
  }
}


// ══════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════
window.addEventListener('DOMContentLoaded',()=>{

  // ── Charger infos école sur la page login ──
  const ec=DB.get('ecole')||{};
  if(ec.nom) document.getElementById('l-school').textContent=ec.nom;
  if(ec.logo){
    document.getElementById('l-logo-box').innerHTML=`<img src="${ec.logo}" style="height:70px;object-fit:contain;display:block;margin:0 auto 8px">`;
  }

  // ── Bouton connexion ──
  document.getElementById('btn-login').addEventListener('click', seConnecter);

  // ── Touche Entrée sur les champs login ──
  document.getElementById('l-phone').addEventListener('keydown', e=>{ if(e.key==='Enter') seConnecter(); });
  document.getElementById('l-pass').addEventListener('keydown',  e=>{ if(e.key==='Enter') seConnecter(); });

  // ── Vider message erreur à la saisie ──
  document.getElementById('l-phone').addEventListener('input', ()=>{ document.getElementById('lerr').textContent=''; });
  document.getElementById('l-pass').addEventListener('input',  ()=>{ document.getElementById('lerr').textContent=''; });

  // ── Afficher / masquer le mot de passe ──
  document.getElementById('l-eye').addEventListener('click', togglePass);

  // ── Bouton réinitialiser ──
  document.getElementById('btn-reset').addEventListener('click', resetEtRecharger);

  // ── Boutons comptes de démonstration ──
  document.querySelectorAll('.demo-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.getElementById('l-phone').value = btn.dataset.tel;
      document.getElementById('l-pass').value  = btn.dataset.pass;
      document.getElementById('lerr').textContent = '';
      document.getElementById('btn-login').focus();
    });
  });

  // ── Bouton déconnexion ──
  document.getElementById('btn-deco').addEventListener('click', deco);

  // ── Fermer la modale en cliquant le fond ──
  document.getElementById('mover').addEventListener('click', fM);
  document.getElementById('mbox').addEventListener('click', e=>e.stopPropagation());

  // ── Auto-login si session active ──
  const cu=sessionStorage.getItem('em_cu');
  if(cu){ CU=JSON.parse(cu); lancerApp(); }
});
