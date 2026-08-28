import frappe


def after_install():
	frappe.db.set_single_value("System Settings", "default_app", "uienhancer")
