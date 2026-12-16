/* One storage layer for every module. Replace this file's internals with API
   calls later and the screens keep working. */
const DB_KEY = 'sms_db_v1';

const seed = {
  students:[
    {id:1,name:'Ayesha Khan',roll:'ST-001',classId:1,gender:'Female',guardian:'Tariq Khan',phone:'0300-1112233',status:'Active',admissionDate:'2023-04-10'},
    {id:2,name:'Bilal Ahmed',roll:'ST-002',classId:2,gender:'Male',guardian:'Ahmed Raza',phone:'0301-4455667',status:'Active',admissionDate:'2023-04-12'},
    {id:3,name:'Fatima Noor',roll:'ST-003',classId:1,gender:'Female',guardian:'Noor Hassan',phone:'0302-7788990',status:'Active',admissionDate:'2024-04-02'}
  ],
  parents:[
    {id:1,name:'Tariq Khan',relation:'Father',studentId:1,phone:'0300-1112233',email:'tariq@example.com'},
    {id:2,name:'Ahmed Raza',relation:'Father',studentId:2,phone:'0301-4455667',email:'ahmed@example.com'}
  ],
  admissions:[{id:1,applicant:'Zain Ali',classId:1,phone:'0303-2223334',status:'Pending',date:'2025-01-15'}],
  classes:[{id:1,name:'Class 6',section:'A',teacherId:1},{id:2,name:'Class 7',section:'B',teacherId:2}],
  subjects:[{id:1,name:'Mathematics',code:'MTH'},{id:2,name:'English',code:'ENG'},{id:3,name:'Science',code:'SCI'}],
  teachers:[{id:1,name:'Sana Iqbal',subjectId:1,phone:'0300-9998887',status:'Active'},{id:2,name:'Omar Farooq',subjectId:2,phone:'0300-9998886',status:'Active'}],
  timetable:[{id:1,classId:1,subjectId:1,teacherId:1,day:'Monday',period:'1',room:'R-12'}],
  studentAttendance:[{id:1,studentId:1,date:'2025-02-10',status:'Present'},{id:2,studentId:2,date:'2025-02-10',status:'Absent'},{id:3,studentId:3,date:'2025-02-10',status:'Present'}],
  staffAttendance:[{id:1,teacherId:1,date:'2025-02-10',status:'Present'}],
  homework:[{id:1,classId:1,subjectId:1,title:'Algebra worksheet',dueDate:'2025-02-20',status:'Assigned'}],
  exams:[{id:1,name:'Mid Term 2025',term:'Term 1',status:'Scheduled'}],
  marks:[{id:1,examId:1,studentId:1,subjectId:1,obtained:82,total:100},{id:2,examId:1,studentId:2,subjectId:1,obtained:67,total:100},{id:3,examId:1,studentId:3,subjectId:2,obtained:91,total:100}],
  feeStructures:[{id:1,classId:1,monthlyTuition:3500,admissionFee:5000,examFee:500},{id:2,classId:2,monthlyTuition:4000,admissionFee:5000,examFee:500}],
  feeChallans:[{id:1,studentId:1,month:'2025-02',amount:3500,status:'Paid'},{id:2,studentId:2,month:'2025-02',amount:4000,status:'Unpaid'}],
  feePayments:[{id:1,challanId:1,amount:3500,date:'2025-02-05',method:'Bank',status:'Active'}],
  scholarships:[{id:1,studentId:3,type:'Merit',percent:25,status:'Active'}],
  libraryBooks:[{id:1,title:'Physics Matters',author:'P. Hamper',isbn:'978-0-00-000001-4',copies:5,available:5}],
  transportRoutes:[{id:1,name:'Route A - Gulberg',vehicle:'LEA-1234',capacity:30,fare:2500}],
  hostel:[{id:1,room:'H-101',type:'Shared',capacity:4,occupied:3}],
  certificates:[{id:1,studentId:1,type:'Bonafide',date:'2025-02-01',status:'Issued'}],
  events:[{id:1,title:'Annual Sports Day',date:'2025-03-14',type:'Event',audience:'All'}],
  expenses:[{id:1,category:'Utilities',amount:18000,date:'2025-02-03',status:'Active',note:'Electricity bill'}],
  payroll:[{id:1,teacherId:1,month:'2025-01',basic:45000,deductions:2000,status:'Active'}],
  users:[{id:1,name:'Admin User',email:'admin@school.pk',role:'admin',status:'Active'},{id:2,name:'Sana Iqbal',email:'teacher@school.pk',role:'teacher',status:'Active'}],
  branches:[{id:1,name:'Main Campus',city:'Lahore',phone:'042-111222333',status:'Active'}],
  settings:[{id:1,schoolName:'Green Valley School',currency:'PKR',address:'12 Canal Road, Lahore'}],
  notifications:[{id:1,title:'Fee reminder sent',date:'2025-02-05',audience:'Parents'}],
  auditLog:[{id:1,action:'create',module:'students',detail:'Seeded demo data',user:'admin',date:'2025-02-01'}],
  contactMessages:[{id:1,name:'Parent Visitor',email:'visitor@example.com',subject:'Admission query',message:'Are admissions open for Class 6?',date:'2025-02-06',status:'New'}],
  tenants:[{id:1,name:'Green Valley School',planId:1,status:'Active'}],
  plans:[{id:1,name:'Growth',price:6000,interval:'month',features:'Up to 500 students'}],
  subscriptions:[{id:1,tenantId:1,planId:1,start:'2025-01-01',status:'Active'}],
  subscriptionPayments:[{id:1,subscriptionId:1,amount:6000,date:'2025-01-01',method:'Bank',status:'Active'}]
};

function load(){
  try{ const raw = localStorage.getItem(DB_KEY); if(raw) return JSON.parse(raw); }catch(e){ /* fall through to seed */ }
  const db = JSON.parse(JSON.stringify(seed)); save(db); return db;
}
function save(db){ localStorage.setItem(DB_KEY, JSON.stringify(db)); }

const Store = {
  db: null,
  init(){ this.db = load(); },
  list(module){ return this.db[module] || []; },
  get(module, id){ return this.list(module).find(r => r.id === Number(id)); },
  nextId(module){ const rows=this.list(module); return rows.length ? Math.max(...rows.map(r=>r.id))+1 : 1; },
  create(module, data){
    const row = Object.assign({id:this.nextId(module)}, data);
    this.db[module].push(row); save(this.db); this.audit('create', module, row); return row;
  },
  update(module, id, patch){
    const row = this.get(module,id); if(!row) return null;
    Object.assign(row, patch); save(this.db); this.audit('update', module, row); return row;
  },
  remove(module, id){
    const i = this.db[module].findIndex(r=>r.id===Number(id));
    if(i<0) return; const row=this.db[module][i];
    this.db[module].splice(i,1); save(this.db); this.audit('delete', module, row);
  },
  audit(action, module, row){
    if(module==='auditLog') return;
    if(!this.db.auditLog) this.db.auditLog=[];
    this.db.auditLog.push({id:this.nextId('auditLog'),action,module,detail:row.name||row.title||('record #'+row.id),user:sessionStorage.getItem('sms_role')||'admin',date:new Date().toISOString().slice(0,10)});
    save(this.db);
  },
  exportJSON(){ return JSON.stringify(this.db, null, 2); },
  importJSON(text){
    const parsed = JSON.parse(text);
    if(typeof parsed !== 'object' || parsed === null) throw new Error('Not a valid backup file');
    this.db = parsed; save(this.db);
  },
  reset(){ localStorage.removeItem(DB_KEY); this.init(); }
};
Store.init();