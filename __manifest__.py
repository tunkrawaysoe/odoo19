{
    "name": "BSS Student Custom",
    "version": "1.0",
    "depends": ["base"],
    "data": [
    "security/student_security.xml",
    "security/ir.model.access.csv",
    "views/student_views.xml",
    "views/class_views.xml",
    "views/attendance_views.xml",
    "views/student_menu.xml",  # <-- Add this line
],

    "application": True,  
    "installable": True,
}
