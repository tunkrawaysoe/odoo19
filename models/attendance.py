from odoo import models, fields, api

class Attendance(models.Model):
    _name = "bss.attendance"
    _description = "Attendance"

    name = fields.Char(string="Attendance Number", readonly=True, default="New")
    student_id = fields.Many2one("bss.student", string="Student")
    date = fields.Date(string="Date")

    @api.model
    def create(self, vals):
        if vals.get('name', 'New') == 'New':
            vals['name'] = self.env['ir.sequence'].next_by_code('bss.attendance') or 'New'
        return super().create(vals)
