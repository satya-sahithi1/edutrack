this is a simple and minimal mobile application app .
it consist of 4 user interfaces (common modes of login - same login page, based on details entered user will be directed to their respective pages)
student - logs in through student admission number and password
teacher through teacher number and password
admin through admin number and password
parent - logs in through child's admission number and password (can view only their child's data)
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

CLASS STRUCTURE
- Total classes: 10 (Class 1 to Class 10)
- Sections per class: 3 (Section A, Section B, Section C)
- Students per section: minimum 15, maximum 30

SUBJECTS
- Class 1 to 6: Telugu, Hindi, English, Maths, Science, Social
- Class 7 to 10: Telugu, Hindi, English, Maths, Physical Science, Biology, Social

EXAMS
- Class 1 to 9: FA-1, FA-2, FA-3, FA-4, SA-1, SA-2
- Class 10: Custom exams (teacher can create exam with custom name, total marks, and subject-wise marks)

NOTIFICATIONS
- Students receive notifications when teacher uploads:
  - New homework
  - New marks
  - New notice/announcement
  - Attendance marked
  - Timetable updated

TEACHER EDIT CAPABILITY
- Teachers can edit all their uploads (marks, homework, attendance, notices, timetable, etc.)
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

PART 1: AUTHENTICATION & USER MANAGEMENT
- Login page with role-based routing (Student, Teacher, Admin, Parent)
- Password authentication for all 4 roles
- Session management
- User role verification and redirect to respective dashboards

PART 2: ADMIN & DATA MANAGEMENT
- Admin login and dashboard
- Student data upload (name, admission number, roll number, photo)
- Class and section management
- Bulk student data entry per class/section

PART 3: TEACHER PORTAL
Teacher login and dashboard
Class & Section selection after login
Student list view per class/section
Teacher features:
- Timetable (common for class - grid editor with rows/columns)
- Library (common - text/picture upload for class/section)
- Projects (individual/group/class - student selector)
- Marks (individual - per student text/picture upload, exam type selection)
- Homework (individual/common - text/image options)
- Attendance (individual - calendar date picker + status)
- Activities (individual/group/class - upload/create toggle)
- Gallery (common - pictures only)
- Achievements (common - pictures only)
- Notice (common - text/picture, calendar scheduling)
- Exam Schedule (common - calendar/schedule option)
All teacher uploads are editable

PART 4: STUDENT & PARENT PORTAL
Student login and dashboard (view only)
Student features:
- View uploaded data (marks, homework, attendance, notices, timetable, etc.)
- Complaint/Suggestion box
- Notifications for new uploads

Parent login and dashboard
Parent features:
- Login using child's admission number
- View ONLY their child's data (marks, attendance, homework, notices, achievements)
- Switch between multiple children if applicable
- Complaint/Suggestion box
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Teacher - after logging in teacher will be given a page where there are multiple class and sections in rectangular boxes { primarily display all classes such as [class-1] [class-2] [class-3] [class-4] [class-5] [class-6] [class-7] [class-8] [class-9] [class-10] ; once the teacher chooses their class ask them sections [section-a] [section-b] [section-c] after choosing section display all the student details such as [student name - admission number - roll number] after this to left let there be a column visible with contents (vertically) [timetable-- this is common for the entire class ( so upon clicking on timetable just give them a plus icon showing for entire class ( upon clicking that the teacher can either upload a picture or text or just simply give them a rectangular column (ask them columns*rows) upon clicking this give them a option to enter text ) library(common))---upon clicking this option just give them a option to enter these for entire class or section -- these can be text or picture or text+picture combined both ;
projects-- upon clicking this icon just give them 3 options ( individual or group or entire class so if it is selected as individual or group display the entire class details and ask them select the ones they want ;
marks-- these are uploaded individually so upon clicking this display the entire student data in columns and rows beside every student just give them a option to upload they can upload in text or in pictures or in both
homework-- same as projects this can be individual or common for entire class -- so whatever they upload it can be text or images or both
attendance--this is individual ( while uploading ask them for certain date or for month they can choose from calendar )
activities-- this is same as projects { teachers can upload data about students to do it or they can upload already done activity posts also depends on teacher so ask them )
gallery--this is common (these will be pictures )
achievements--this is also common (these will be pictures)
notice(about holidays and stuff)-need to ask teacher what exactly they want to and this also can be selected from calendar and scheduled also
exam schedule --again this is common for everyone -- and depends on teacher how exactly they wanna upload ; can choose from calendar or schedule it ;
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Students - login through their respective admission number and passwords upon logging in
students role is to only see the data uploaded and see the stuff done and nothing else
additionally student has a complaint or suggestion box where they can submit their query or suggestion
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Parent Portal - parent logs in using their child's admission number and password
- Parent can view ONLY their child's data (read-only access)
- Can view: marks, attendance, homework, notices, achievements
- If parent has multiple children in the same school, they can switch between children
- Can submit complaints/suggestions (similar to students)
- Cannot upload or edit any data

Admin -- admin is the person who uploads all the student data into the app ;;
firstly when admin logs in they upload the entire data that may be text or picture [student name - admission number - roll number ] and similarly for all sections firstly they choose class and section and then upload all this data

this entire app works on these principles and minimal data