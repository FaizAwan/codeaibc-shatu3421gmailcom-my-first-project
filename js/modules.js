/* Module definitions: fields drive the generic CRUD screens.
   protected = true means records are never deleted, only cancelled/reversed. */
const PROTECTED = ['feeChallans','feePayments','expenses','payroll','auditLog','subscriptions','subscriptionPayments'];

const MODULES = {
  students:{title:'Students',group:'People',fields:[['name','text'],['roll','text'],['classId','class'],['gender',['Male','Female']],['guardian','text'],['phone','text'],['status',['Active','Inactive']]]},
  parents:{title:'Parents',group:'People',fields:[['name','text'],['relation',['Father','Mother','Guardian']],['studentId','student'],['phone','text'],['email','email']]},
  admissions:{title:'Admissions',group:'People',fields:[['applicant','text'],['classId','class'],['phone','text'],['status',['Pending','Approved','Rejected']],['date','date']]},
  teachers:{title:'Teachers',group:'People',fields:[['name','text'],['subjectId','subject'],['phone','text'],['status',['Active','Inactive']]]},
  users:{title:'Users and roles',group:'People',fields:[['name','text'],['email','email'],['role',['admin','teacher','student','parent']],['status',['Active','Inactive']]]},
  classes:{title:'Classes and sections',group:'Academics',fields:[['name','text'],['section','text'],['teacherId','teacher']]},
  subjects:{title:'Subjects',group:'Academics',fields:[['name','text'],['code','text']]},
  timetable:{title:'Timetable',group:'Academics',fields:[['classId','class'],['subjectId','subject'],['teacherId','teacher'],['day',['Monday','Tuesday','Wednesday','Thursday','Friday']],['period',['1','2','3','4','5','6','7','8']],['room','text']]},
  studentAttendance:{title:'Student attendance',group:'Academics',fields:[['studentId','student'],['date','date'],['status',['Present','Absent','Leave']]]},
  staffAttendance:{title:'Staff attendance',group:'Academics',fields:[['teacherId','teacher'],['date','date'],['status',['Present','Absent','Leave']]]},
  homework:{title:'Homework',group:'Academics',fields:[['classId','class'],['subjectId','subject'],['title','text'],['dueDate','date'],['status',['Assigned','Submitted','Checked']]]},
  exams:{title:'Exams',group:'Academics',fields:[['name','text'],['term',['Term 1','Term 2','Final']],['status',['Scheduled','Ongoing','Completed']]]},
  marks:{title:'Marks and results',group:'Academics',fields:[['examId','exam'],['studentId','student'],['subjectId','subject'],['obtained','number'],['total','number']]},
  feeStructures:{title:'Fee structures',group:'Fees',fields:[['classId','class'],['monthlyTuition','number'],['admissionFee','number'],['examFee','number']]},
  feeChallans:{title:'Fee challans',group:'Fees',fields:[['studentId','student'],['month','text'],['amount','number'],['status',['Unpaid','Paid']]]},
  feePayments:{title:'Fee payments',group:'Fees',fields:[['challanId','challan'],['amount','number'],['date','date'],['method',['Cash','Bank','Online']],['status',['Active','Reversed']]]},
  scholarships:{title:'Scholarships',group:'Fees',fields:[['studentId','student'],['type',['Merit','Need','Sibling']],['percent','number'],['status',['Active','Inactive']]]},
  libraryBooks:{title:'Library books',group:'Operations',fields:[['title','text'],['author','text'],['isbn','text'],['copies','number'],['available','number']]},
  transportRoutes:{title:'Transport routes',group:'Operations',fields:[['name','text'],['vehicle','text'],['capacity','number'],['fare','number']]},
  hostel:{title:'Hostel',group:'Operations',fields:[['room','text'],['type',['Shared','Single']],['capacity','number'],['occupied','number']]},
  certificates:{title:'Certificates',group:'Operations',fields:[['studentId','student'],['type',['Bonafide','Character','Leaving']],['date','date'],['status',['Issued','Pending']]]},
  events:{title:'Events and notices',group:'Operations',fields:[['title','text'],['date','date'],['type',['Event','Notice','Holiday']],['audience',['All','Students','Parents','Staff']]]},
  expenses:{title:'Expenses',group:'Finance',fields:[['category',['Utilities','Salaries','Maintenance','Other']],['amount','number'],['date','date'],['note','text'],['status',['Active','Cancelled']]]},
  payroll:{title:'Payroll',group:'Finance',fields:[['teacherId','teacher'],['month','text'],['basic','number'],['deductions','number'],['status',['Active','Reversed']]]},
  branches:{title:'Branches',group:'Administration',fields:[['name','text'],['city','text'],['phone','text'],['status',['Active','Inactive']]]},
  settings:{title:'Settings',group:'Administration',fields:[['schoolName','text'],['currency','text'],['address','text']]},
  notifications:{title:'Notifications',group:'Administration',fields:[['title','text'],['date','date'],['audience',['All','Students','Parents','Staff']]]},
  contactMessages:{title:'Contact messages',group:'Administration',fields:[['name','text'],['email','email'],['subject','text'],['message','textarea'],['status',['New','Read']]]},
  auditLog:{title:'Audit log',group:'Administration',fields:[['action','text'],['module','text'],['detail','text'],['user','text'],['date','date']]},
  tenants:{title:'Tenants',group:'SaaS',fields:[['name','text'],['planId','plan'],['status',['Active','Suspended']]]},
  plans:{title:'Plans',group:'SaaS',fields:[['name','text'],['price','number'],['interval',['month','year']],['features','text']]},
  subscriptions:{title:'Subscriptions',group:'SaaS',fields:[['tenantId','tenant'],['planId','plan'],['start','date'],['status',['Active','Cancelled']]]},
  subscriptionPayments:{title:'Subscription payments',group:'SaaS',fields:[['subscriptionId','subscription'],['amount','number'],['date','date'],['method',['Cash','Bank','Online']],['status',['Active','Reversed']]]}
};
Object.keys(MODULES).forEach(k => MODULES[k].protected = PROTECTED.includes(k));

const LOOKUPS = {
  class: ()=> Store.list('classes').map(c=>({value:c.id,label:c.name+' '+c.section})),
  student: ()=> Store.list('students').map(s=>({value:s.id,label:s.name})),
  teacher: ()=> Store.list('teachers').map(t=>({value:t.id,label:t.name})),
  subject: ()=> Store.list('subjects').map(s=>({value:s.id,label:s.name})),
  exam: ()=> Store.list('exams').map(e=>({value:e.id,label:e.name})),
  challan: ()=> Store.list('feeChallans').map(c=>({value:c.id,label:'#'+c.id+' '+c.month})),
  plan: ()=> Store.list('plans').map(p=>({value:p.id,label:p.name})),
  tenant: ()=> Store.list('tenants').map(t=>({value:t.id,label:t.name})),
  subscription: ()=> Store.list('subscriptions').map(s=>({value:s.id,label:'#'+s.id}))
};