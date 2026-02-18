from odoo import models, fields, api

class Student(models.Model):
    _name = "bss.student"
    _description = "Student"

    name = fields.Char(required=True)
    student_number = fields.Char(string="Student Number", readonly=True, copy=False, default="New")
    class_id = fields.Many2one("bss.class", string="Class")
    subject_ids = fields.Many2many("bss.subject", string="Subjects")
    contact_id = fields.Many2one("res.partner", string="Contact")

    @api.model
    def create(self, vals):
        if vals.get('student_number', 'New') == 'New':
            vals['student_number'] = self.env['ir.sequence'].next_by_code('bss.student') or 'New'
        student = super().create(vals)
        if student.contact_id:
            student.contact_id.name = student.name
        return student

    def write(self, vals):
        res = super().write(vals)
        if 'name' in vals:
            for rec in self:
                if rec.contact_id:
                    rec.contact_id.name = rec.name
        return res

    @api.onchange('class_id')
    def _onchange_class_id(self):
        if self.class_id:
            self.subject_ids = self.class_id.subject_ids
