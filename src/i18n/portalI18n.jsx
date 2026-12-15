/* eslint-disable react-refresh/only-export-components */
// ============================================================
//  Client Portal language (English / Spanish)
//  - t('key', { var }) looks up the active language, falls back to English.
//  - The choice is kept in localStorage and in the client's profile
//    (preferred_locale), which also sets the language of portal e-mails.
// ============================================================
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePortalAuth } from '../context/PortalAuthContext';
import * as portalApi from '../services/portalApi';

const STORAGE_KEY = 'ubc_portal_lang';

const en = {
  'common.loading': 'Loading…',
  'common.save': 'Save',
  'common.saving': 'Saving…',
  'common.submitting': 'Submitting…',
  'common.fullName': 'Full name',
  'common.typeLegalName': 'Type your full legal name',
  'common.signature': 'Signature',
  'common.decline': 'Decline',
  'common.close': 'Close',
  'common.backToLogin': '← Back to login',
  'common.email': 'Email',
  'common.password': 'Password',
  'common.view': 'View',
  'common.open': 'Open',

  'lang.label': 'Language',
  'lang.en': 'English',
  'lang.es': 'Español',

  'layout.portal': 'Client Portal',
  'layout.projects': 'My Projects',
  'layout.invoices': 'My Invoices',
  'layout.profile': 'My Profile',
  'layout.logout': 'Log out',
  'layout.toggleMenu': 'Toggle menu',
  'layout.footer': 'Unique Building Contractors — Client Portal',
  'layout.booting': 'Loading your portal…',
  'layout.installApp': 'Install app',
  'layout.installIos': 'In Safari, tap Share (the square with an arrow) and then “Add to Home Screen”.',
  'layout.close': 'Close',

  'login.title': 'Client Portal',
  'login.seo': 'Client Login',
  'login.sub': 'Log in to track your project, sign documents, choose finishes and chat with your team.',
  'login.submit': 'Log in',
  'login.sending': 'Logging in…',
  'login.error': 'Could not log in. Please try again.',
  'login.forgot': 'Forgot your password?',
  'login.backSite': '← Back to the main site',

  'forgot.title': 'Reset Password',
  'forgot.sub': "Enter your account email and we'll send you a link to set a new password.",
  'forgot.sent': 'If that email is registered, a reset link is on its way.',
  'forgot.submit': 'Send reset link',
  'forgot.sending': 'Sending…',
  'forgot.error': 'Could not send the reset link. Please try again.',

  'reset.title': 'Set Your Password',
  'reset.sub': 'Choose a password to activate your client portal account',
  'reset.for': ' for {email}',
  'reset.new': 'New password',
  'reset.confirm': 'Confirm password',
  'reset.submit': 'Set password & log in',
  'reset.missingEmail': 'This link is missing your email address. Please request a new one.',
  'reset.error': 'Could not set your password. The link may have expired.',

  'status.planning': 'Planning',
  'status.in_progress': 'In Progress',
  'status.on_hold': 'On Hold',
  'status.completed': 'Completed',
  'status.cancelled': 'Cancelled',
  'status.pending': 'Pending',

  'dash.seo': 'My Projects',
  'dash.welcome': 'Welcome back',
  'dash.sub': "Here's an overview of your projects.",
  'dash.loading': 'Loading your projects…',
  'dash.empty': 'No projects are linked to your account yet. Reach out to your project manager if you believe this is a mistake.',
  'dash.progress': '{percent}% complete · {done} of {total} tasks done',
  'dash.viewProject': 'View project',
  'dash.balance': 'Balance due across your projects',
  'dash.viewInvoices': 'View invoices',

  'actions.title': 'Waiting on you',
  'actions.none': "You're all caught up — nothing needs your attention right now.",
  'actions.proposal': 'Review and sign proposal {ref}',
  'actions.selection': 'Complete and sign “{ref}”',
  'actions.walkthrough': 'Review and sign the final walkthrough',
  'actions.invoice': 'Pay invoice {ref} — {amount}',
  'actions.invoiceDue': 'due {date}',
  'actions.overdue': 'Overdue',
  'actions.messages': '{count} new message(s) from your team',
  'actions.open': 'Open',

  'project.loading': 'Loading project…',
  'project.back': 'All projects',
  'project.backToList': '← Back to my projects',
  'tab.overview': 'Overview',
  'tab.schedule': 'Schedule',
  'tab.gallery': 'Photos',
  'tab.files': 'Files',
  'tab.invoices': 'Payments',
  'tab.contract': 'Contract',
  'tab.walkthrough': 'Walkthrough',
  'tab.materials': 'Material Selection',
  'tab.warranty': 'Warranty',
  'tab.chat': 'Chat',

  'overview.progress': 'Progress',
  'overview.complete': 'Complete',
  'overview.tasks': 'Tasks',
  'overview.noTasks': 'No tasks have been added yet.',
  'overview.recent': 'Recent progress',
  'overview.noProgress': 'No progress updates yet.',
  'overview.start': 'Start',
  'overview.estCompletion': 'Est. completion',
  'overview.location': 'Location',
  'overview.contact': 'Your contact',
  'overview.photoOf': 'Photo {n} of {total}',
  'overview.about': 'About this project',
  'overview.jobSite': 'Job site',
  'overview.openPhoto': 'Open photo',

  'schedule.title': 'Project schedule',
  'schedule.sub': 'Visits, deliveries and work dates planned for your home.',
  'schedule.upcoming': 'Upcoming',
  'schedule.past': 'Past',
  'schedule.tasks': 'Work dates',
  'schedule.empty': 'No dates have been scheduled yet. Your project manager will add them here.',
  'schedule.allDay': 'All day',
  'event.task': 'Work',
  'event.meeting': 'Meeting',
  'event.deadline': 'Deadline',
  'event.inspection': 'Inspection',
  'event.site_visit': 'Site visit',
  'event.other': 'Other',

  'gallery.title': 'Project photos',
  'gallery.sub': 'Every photo your team has shared, newest first.',
  'gallery.empty': 'No photos have been shared yet.',

  'files.title': 'Files & Photos',
  'files.sub': 'Share documents or photos with your project team — inspection reports, HOA approvals, reference photos, anything they should see.',
  'files.drop': 'Click to upload or drag files here',
  'files.types': 'PDF, JPG, PNG, WEBP, HEIC, DOC — up to 20 MB each, 10 files at a time',
  'files.uploading': 'Uploading…',
  'files.uploaded': 'Uploaded successfully.',
  'files.uploadFailed': 'Upload failed. Please try again.',
  'files.confirmDelete': 'Delete "{name}"? This can\'t be undone.',
  'files.deleteFailed': 'Could not delete this file.',
  'files.downloadFailed': 'Could not download this file.',
  'files.empty': 'No files yet.',
  'files.download': 'Download',
  'files.downloading': 'Downloading…',

  'pay.title': 'Payment summary',
  'pay.contract': 'Contract total',
  'pay.invoiced': 'Invoiced',
  'pay.paid': 'Paid',
  'pay.balance': 'Balance due',
  'pay.next': 'Next payment: {amount} for invoice {ref}',
  'pay.nextDue': ' — due {date}',
  'pay.payNow': 'View & pay',
  'pay.allPaid': 'All issued invoices are paid. Thank you!',
  'pay.schedule': 'Payment schedule',
  'pay.scheduleSub': 'The payments agreed for this project.',
  'pay.sched.pending': 'Upcoming',
  'pay.sched.invoiced': 'Invoiced',
  'pay.sched.paid': 'Paid',
  'pay.ofContract': '{pct}% of contract',
  'inv.payments': 'Payments received',

  'inv.seo': 'My Invoices',
  'inv.title': 'My invoices',
  'inv.sub': 'Review your issued invoices and current balances.',
  'inv.loading': 'Loading invoices…',
  'inv.projectTitle': 'Project invoices',
  'inv.emptyAccount': 'No invoices are available for this account yet.',
  'inv.emptyProject': 'No invoices are available for this project yet.',
  'inv.issued': 'Issued',
  'inv.due': 'Due',
  'inv.total': 'Total',
  'inv.balance': 'Balance',
  'inv.open': 'Open invoice & pay',
  'inv.openPaid': 'Open invoice',
  'inv.overdue': 'Overdue',
  'inv.status.sent': 'Sent',
  'inv.status.viewed': 'Viewed',
  'inv.status.approved': 'Approved',
  'inv.status.paid': 'Paid',
  'inv.status.cancelled': 'Cancelled',

  'contract.loading': 'Loading contract…',
  'contract.none': 'No contract or proposal is available for signature yet.',
  'contract.list': 'Contract & change orders',
  'contract.status.sent': 'Waiting for you',
  'contract.status.accepted': 'Accepted',
  'contract.status.rejected': 'Declined',
  'contract.print': 'Save / Print PDF',
  'contract.printHint': 'Select “Save as PDF” in the print window.',
  'contract.printBlocked': 'Your browser blocked the print window. Please allow pop-ups for this site and try again.',
  'contract.description': 'Description',
  'contract.qty': 'Qty',
  'contract.total': 'Total',
  'contract.optional': "Optional items — select what you'd like to include:",
  'contract.totalLine': 'Total: {amount}',
  'contract.signedBy': '{status} by {name} on {date}',
  'contract.agree': 'I have reviewed this contract/proposal and agree to its terms.',
  'contract.missing': 'Please type your full name, sign, and confirm the agreement checkbox.',
  'contract.submitFailed': 'Could not submit your response.',
  'contract.accept': 'Sign & Accept',
  'contract.validUntil': 'Valid until {date}',

  'walk.loading': 'Loading walkthrough checklist…',
  'walk.none': 'No walkthrough checklist has been created for this project yet.',
  'walk.general': 'General',
  'walk.note': 'Add a note (optional)',
  'walk.noteLabel': 'Note: {note}',
  'walk.signedBy': 'Signed off by {name} on {date}',
  'walk.checkAll': 'Check off every item before signing.',
  'walk.missing': 'Please type your full name and sign before completing the walkthrough.',
  'walk.submitFailed': 'Could not submit sign-off.',
  'walk.submit': 'Sign Off Walkthrough',

  'mat.title': 'Material Selection',
  'mat.sub': 'Choose the finishes and materials for your project, one category at a time. Save your progress and return any time before signing.',
  'mat.loading': 'Loading material selections…',
  'mat.none': 'No material selection forms have been prepared yet. Contact your Project Manager.',
  'mat.submitted': 'Signed — awaiting UBC',
  'mat.confirmed': 'Confirmed by both parties',
  'mat.draft': 'Draft — ready to complete',
  'mat.changeOrderFor': ' · Change order for #{id}',
  'mat.complete': 'Complete form',
  'mat.view': 'View selections',
  'mat.leave': 'Leave without saving your changes?',
  'mat.missing': 'Enter your full name, draw your signature and confirm the acknowledgment.',
  'mat.confirmSign': 'Sign and send these selections to UBC? The signed form will be locked.',
  'mat.back': '← All forms',
  'mat.loadingForm': 'Loading form…',
  'mat.form': 'Form #{id}',
  'mat.conflict': 'Please copy any unsaved entries you need, then return to the form list and reopen this form to load the latest version.',
  'mat.saveDraft': 'Save draft',
  'mat.unsaved': 'Unsaved changes',
  'mat.saved': 'Saved',
  'mat.coApproval': 'Change order approval',
  'mat.ack': 'Client acknowledgment of selections',
  'mat.draw': 'Draw your signature',
  'mat.agree': 'I have reviewed all sections and agree to the acknowledgment above.',
  'mat.sign': 'Sign & send to UBC',
  'mat.cat.finishes': 'Interior Finishes',
  'mat.cat.flooring': 'Flooring & Tile',
  'mat.cat.windows_doors': 'Windows & Exterior Doors',
  'mat.cat.plumbing': 'Plumbing',
  'mat.cat.kitchen': 'Kitchen',
  'mat.cat.bathroom': 'Bathroom',
  'mat.cat.countertops': 'Countertops',
  'mat.cat.lighting': 'Lighting & Electrical',
  'mat.cat.systems': 'Systems & Safety',

  'warranty.title': 'Warranty',
  'warranty.until': 'Your warranty is valid until {date}.',
  'warranty.expired': 'Your warranty period ended on {date}. You can still contact us about any issue.',
  'warranty.noDate': 'Ask your project manager about the warranty coverage for this project.',
  'warranty.docs': 'Warranty documents',
  'warranty.noDocs': 'Warranty documents will appear here once they are shared with you.',
  'warranty.report': 'Report an issue',
  'warranty.reportSub': 'Tell us what is happening and where. Your request goes to your project team in the project chat.',
  'warranty.location': 'Where in the home? (optional)',
  'warranty.description': 'What is the problem?',
  'warranty.send': 'Send request',
  'warranty.sent': 'Your request was sent. Your team will reply in the Chat tab.',
  'warranty.failed': 'Could not send your request.',
  'warranty.notYet': 'Warranty requests open once the project is completed. Until then, use the Chat tab for anything you need.',
  'warranty.mine': 'My requests',
  'warranty.st.open': 'Received',
  'warranty.st.scheduled': 'Visit scheduled',
  'warranty.st.in_progress': 'In progress',
  'warranty.st.resolved': 'Resolved',
  'warranty.st.rejected': 'Not covered',
  'warranty.visit': 'Visit: {date}',
  'warranty.sentOn': 'Sent {date}',

  'chat.loading': 'Loading conversation…',
  'chat.empty': 'No messages yet — say hello to your project team!',
  'chat.attach': 'Attach a file',
  'chat.placeholder': 'Message your project team…',
  'chat.attached': 'Attached: {name}',
  'chat.failed': 'Could not send your message.',

  'profile.seo': 'My Profile',
  'profile.title': 'My profile',
  'profile.sub': 'Keep your contact details up to date and choose how we keep you informed.',
  'profile.contact': 'Contact details',
  'profile.firstName': 'First name',
  'profile.lastName': 'Last name',
  'profile.company': 'Company (optional)',
  'profile.phone': 'Phone',
  'profile.phone2': 'Second phone',
  'profile.address': 'Address',
  'profile.city': 'City',
  'profile.state': 'State',
  'profile.zip': 'ZIP code',
  'profile.emailNote': 'To change your login email, please contact your project manager.',
  'profile.prefs': 'Notifications & language',
  'profile.notify': 'E-mail me when there is new progress, new photos or something to sign',
  'profile.saved': 'Your profile was updated.',
  'profile.password': 'Change password',
  'profile.current': 'Current password',
  'profile.newPassword': 'New password (8+ characters)',
  'profile.confirmPassword': 'Confirm new password',
  'profile.changePassword': 'Update password',
  'profile.passwordSaved': 'Your password was changed. Other devices were signed out.',
  'profile.passwordMismatch': 'The new passwords do not match.',
};

const es = {
  'common.loading': 'Cargando…',
  'common.save': 'Guardar',
  'common.saving': 'Guardando…',
  'common.submitting': 'Enviando…',
  'common.fullName': 'Nombre completo',
  'common.typeLegalName': 'Escriba su nombre legal completo',
  'common.signature': 'Firma',
  'common.decline': 'Rechazar',
  'common.close': 'Cerrar',
  'common.backToLogin': '← Volver a iniciar sesión',
  'common.email': 'Correo electrónico',
  'common.password': 'Contraseña',
  'common.view': 'Ver',
  'common.open': 'Abrir',

  'lang.label': 'Idioma',

  'layout.portal': 'Portal del Cliente',
  'layout.projects': 'Mis proyectos',
  'layout.invoices': 'Mis facturas',
  'layout.profile': 'Mi perfil',
  'layout.logout': 'Cerrar sesión',
  'layout.toggleMenu': 'Abrir menú',
  'layout.footer': 'Unique Building Contractors — Portal del Cliente',
  'layout.booting': 'Cargando su portal…',
  'layout.installApp': 'Instalar app',
  'layout.installIos': 'En Safari, toque Compartir (el cuadrado con la flecha) y luego “Añadir a pantalla de inicio”.',
  'layout.close': 'Cerrar',

  'login.title': 'Portal del Cliente',
  'login.seo': 'Acceso de clientes',
  'login.sub': 'Inicie sesión para seguir su proyecto, firmar documentos, elegir acabados y hablar con su equipo.',
  'login.submit': 'Iniciar sesión',
  'login.sending': 'Iniciando sesión…',
  'login.error': 'No se pudo iniciar sesión. Inténtelo de nuevo.',
  'login.forgot': '¿Olvidó su contraseña?',
  'login.backSite': '← Volver al sitio principal',

  'forgot.title': 'Restablecer contraseña',
  'forgot.sub': 'Escriba el correo de su cuenta y le enviaremos un enlace para crear una nueva contraseña.',
  'forgot.sent': 'Si ese correo está registrado, el enlace va en camino.',
  'forgot.submit': 'Enviar enlace',
  'forgot.sending': 'Enviando…',
  'forgot.error': 'No se pudo enviar el enlace. Inténtelo de nuevo.',

  'reset.title': 'Cree su contraseña',
  'reset.sub': 'Elija una contraseña para activar su cuenta del portal',
  'reset.for': ' de {email}',
  'reset.new': 'Nueva contraseña',
  'reset.confirm': 'Confirmar contraseña',
  'reset.submit': 'Guardar contraseña y entrar',
  'reset.missingEmail': 'A este enlace le falta su correo. Solicite uno nuevo.',
  'reset.error': 'No se pudo guardar la contraseña. Es posible que el enlace haya vencido.',

  'status.planning': 'Planificación',
  'status.in_progress': 'En progreso',
  'status.on_hold': 'En pausa',
  'status.completed': 'Terminado',
  'status.cancelled': 'Cancelado',
  'status.pending': 'Pendiente',

  'dash.seo': 'Mis proyectos',
  'dash.welcome': 'Bienvenido de nuevo',
  'dash.sub': 'Este es el resumen de sus proyectos.',
  'dash.loading': 'Cargando sus proyectos…',
  'dash.empty': 'Todavía no hay proyectos vinculados a su cuenta. Si cree que es un error, contacte a su gerente de proyecto.',
  'dash.progress': '{percent}% completado · {done} de {total} tareas terminadas',
  'dash.viewProject': 'Ver proyecto',
  'dash.balance': 'Saldo pendiente de sus proyectos',
  'dash.viewInvoices': 'Ver facturas',

  'actions.title': 'Pendiente de usted',
  'actions.none': 'Está todo al día: no hay nada que requiera su atención.',
  'actions.proposal': 'Revisar y firmar la propuesta {ref}',
  'actions.selection': 'Completar y firmar “{ref}”',
  'actions.walkthrough': 'Revisar y firmar la revisión final',
  'actions.invoice': 'Pagar la factura {ref} — {amount}',
  'actions.invoiceDue': 'vence el {date}',
  'actions.overdue': 'Vencida',
  'actions.messages': '{count} mensaje(s) nuevo(s) de su equipo',
  'actions.open': 'Abrir',

  'project.loading': 'Cargando proyecto…',
  'project.back': 'Todos los proyectos',
  'project.backToList': '← Volver a mis proyectos',
  'tab.overview': 'Resumen',
  'tab.schedule': 'Calendario',
  'tab.gallery': 'Fotos',
  'tab.files': 'Archivos',
  'tab.invoices': 'Pagos',
  'tab.contract': 'Contrato',
  'tab.walkthrough': 'Revisión final',
  'tab.materials': 'Selección de materiales',
  'tab.warranty': 'Garantía',
  'tab.chat': 'Chat',

  'overview.progress': 'Avance',
  'overview.complete': 'Completado',
  'overview.tasks': 'Tareas',
  'overview.noTasks': 'Todavía no hay tareas.',
  'overview.recent': 'Avances recientes',
  'overview.noProgress': 'Todavía no hay avances.',
  'overview.start': 'Inicio',
  'overview.estCompletion': 'Fin estimado',
  'overview.location': 'Ubicación',
  'overview.contact': 'Su contacto',
  'overview.photoOf': 'Foto {n} de {total}',
  'overview.about': 'Sobre este proyecto',
  'overview.jobSite': 'Lugar de la obra',
  'overview.openPhoto': 'Abrir foto',

  'schedule.title': 'Calendario del proyecto',
  'schedule.sub': 'Visitas, entregas y fechas de trabajo planeadas en su casa.',
  'schedule.upcoming': 'Próximas',
  'schedule.past': 'Pasadas',
  'schedule.tasks': 'Fechas de trabajo',
  'schedule.empty': 'Todavía no hay fechas programadas. Su gerente de proyecto las agregará aquí.',
  'schedule.allDay': 'Todo el día',
  'event.task': 'Trabajo',
  'event.meeting': 'Reunión',
  'event.deadline': 'Fecha límite',
  'event.inspection': 'Inspección',
  'event.site_visit': 'Visita',
  'event.other': 'Otro',

  'gallery.title': 'Fotos del proyecto',
  'gallery.sub': 'Todas las fotos que su equipo ha compartido, de la más reciente a la más antigua.',
  'gallery.empty': 'Todavía no se han compartido fotos.',

  'files.title': 'Archivos y fotos',
  'files.sub': 'Comparta documentos o fotos con su equipo: informes de inspección, aprobaciones de la HOA, fotos de referencia o cualquier cosa que deban ver.',
  'files.drop': 'Haga clic para subir o arrastre archivos aquí',
  'files.types': 'PDF, JPG, PNG, WEBP, HEIC, DOC — hasta 20 MB cada uno, 10 archivos a la vez',
  'files.uploading': 'Subiendo…',
  'files.uploaded': 'Archivos subidos.',
  'files.uploadFailed': 'No se pudo subir. Inténtelo de nuevo.',
  'files.confirmDelete': '¿Eliminar "{name}"? No se puede deshacer.',
  'files.deleteFailed': 'No se pudo eliminar este archivo.',
  'files.downloadFailed': 'No se pudo descargar este archivo.',
  'files.empty': 'Todavía no hay archivos.',
  'files.download': 'Descargar',
  'files.downloading': 'Descargando…',

  'pay.title': 'Resumen de pagos',
  'pay.contract': 'Total del contrato',
  'pay.invoiced': 'Facturado',
  'pay.paid': 'Pagado',
  'pay.balance': 'Saldo pendiente',
  'pay.next': 'Próximo pago: {amount} de la factura {ref}',
  'pay.nextDue': ' — vence el {date}',
  'pay.payNow': 'Ver y pagar',
  'pay.allPaid': 'Todas las facturas emitidas están pagadas. ¡Gracias!',
  'pay.schedule': 'Calendario de pagos',
  'pay.scheduleSub': 'Los pagos acordados para este proyecto.',
  'pay.sched.pending': 'Próximo',
  'pay.sched.invoiced': 'Facturado',
  'pay.sched.paid': 'Pagado',
  'pay.ofContract': '{pct}% del contrato',
  'inv.payments': 'Pagos recibidos',

  'inv.seo': 'Mis facturas',
  'inv.title': 'Mis facturas',
  'inv.sub': 'Revise sus facturas emitidas y los saldos pendientes.',
  'inv.loading': 'Cargando facturas…',
  'inv.projectTitle': 'Facturas del proyecto',
  'inv.emptyAccount': 'Todavía no hay facturas en su cuenta.',
  'inv.emptyProject': 'Todavía no hay facturas para este proyecto.',
  'inv.issued': 'Emitida',
  'inv.due': 'Vence',
  'inv.total': 'Total',
  'inv.balance': 'Saldo',
  'inv.open': 'Abrir factura y pagar',
  'inv.openPaid': 'Abrir factura',
  'inv.overdue': 'Vencida',
  'inv.status.sent': 'Enviada',
  'inv.status.viewed': 'Vista',
  'inv.status.approved': 'Aprobada',
  'inv.status.paid': 'Pagada',
  'inv.status.cancelled': 'Cancelada',

  'contract.loading': 'Cargando contrato…',
  'contract.none': 'Todavía no hay un contrato o propuesta para firmar.',
  'contract.list': 'Contrato y órdenes de cambio',
  'contract.status.sent': 'Esperando su respuesta',
  'contract.status.accepted': 'Aceptado',
  'contract.status.rejected': 'Rechazado',
  'contract.print': 'Guardar / Imprimir PDF',
  'contract.printHint': 'Elija “Guardar como PDF” en la ventana de impresión.',
  'contract.printBlocked': 'Su navegador bloqueó la ventana de impresión. Permita las ventanas emergentes para este sitio e inténtelo de nuevo.',
  'contract.description': 'Descripción',
  'contract.qty': 'Cant.',
  'contract.total': 'Total',
  'contract.optional': 'Opcionales: marque lo que desea incluir:',
  'contract.totalLine': 'Total: {amount}',
  'contract.signedBy': '{status} por {name} el {date}',
  'contract.agree': 'Revisé este contrato/propuesta y acepto sus términos.',
  'contract.missing': 'Escriba su nombre completo, firme y marque la casilla de aceptación.',
  'contract.submitFailed': 'No se pudo enviar su respuesta.',
  'contract.accept': 'Firmar y aceptar',
  'contract.validUntil': 'Válido hasta {date}',

  'walk.loading': 'Cargando la lista de revisión…',
  'walk.none': 'Todavía no hay una lista de revisión final para este proyecto.',
  'walk.general': 'General',
  'walk.note': 'Agregar una nota (opcional)',
  'walk.noteLabel': 'Nota: {note}',
  'walk.signedBy': 'Firmado por {name} el {date}',
  'walk.checkAll': 'Marque todos los puntos antes de firmar.',
  'walk.missing': 'Escriba su nombre completo y firme antes de terminar la revisión.',
  'walk.submitFailed': 'No se pudo enviar la firma.',
  'walk.submit': 'Firmar revisión final',

  'mat.title': 'Selección de materiales',
  'mat.sub': 'Elija los acabados y materiales de su proyecto, una categoría a la vez. Guarde su avance y vuelva cuando quiera antes de firmar.',
  'mat.loading': 'Cargando selecciones…',
  'mat.none': 'Todavía no hay formularios de selección. Contacte a su gerente de proyecto.',
  'mat.submitted': 'Firmado — esperando a UBC',
  'mat.confirmed': 'Confirmado por ambas partes',
  'mat.draft': 'Borrador — listo para completar',
  'mat.changeOrderFor': ' · Orden de cambio de #{id}',
  'mat.complete': 'Completar formulario',
  'mat.view': 'Ver selecciones',
  'mat.leave': '¿Salir sin guardar los cambios?',
  'mat.missing': 'Escriba su nombre completo, dibuje su firma y confirme la declaración.',
  'mat.confirmSign': '¿Firmar y enviar estas selecciones a UBC? El formulario firmado quedará bloqueado.',
  'mat.back': '← Todos los formularios',
  'mat.loadingForm': 'Cargando formulario…',
  'mat.form': 'Formulario #{id}',
  'mat.conflict': 'Copie lo que no haya guardado, vuelva a la lista y abra de nuevo este formulario para cargar la versión más reciente.',
  'mat.saveDraft': 'Guardar borrador',
  'mat.unsaved': 'Cambios sin guardar',
  'mat.saved': 'Guardado',
  'mat.coApproval': 'Aprobación de la orden de cambio',
  'mat.ack': 'Declaración del cliente sobre las selecciones',
  'mat.draw': 'Dibuje su firma',
  'mat.agree': 'Revisé todas las secciones y acepto la declaración anterior.',
  'mat.sign': 'Firmar y enviar a UBC',
  'mat.cat.finishes': 'Acabados interiores',
  'mat.cat.flooring': 'Pisos y azulejos',
  'mat.cat.windows_doors': 'Ventanas y puertas exteriores',
  'mat.cat.plumbing': 'Plomería',
  'mat.cat.kitchen': 'Cocina',
  'mat.cat.bathroom': 'Baño',
  'mat.cat.countertops': 'Encimeras',
  'mat.cat.lighting': 'Iluminación y electricidad',
  'mat.cat.systems': 'Sistemas y seguridad',

  'warranty.title': 'Garantía',
  'warranty.until': 'Su garantía es válida hasta el {date}.',
  'warranty.expired': 'Su garantía terminó el {date}. Igual puede escribirnos por cualquier problema.',
  'warranty.noDate': 'Consulte a su gerente de proyecto sobre la cobertura de garantía de este proyecto.',
  'warranty.docs': 'Documentos de garantía',
  'warranty.noDocs': 'Los documentos de garantía aparecerán aquí cuando se compartan con usted.',
  'warranty.report': 'Reportar un problema',
  'warranty.reportSub': 'Cuéntenos qué pasa y dónde. Su solicitud le llega a su equipo en el chat del proyecto.',
  'warranty.location': '¿En qué parte de la casa? (opcional)',
  'warranty.description': '¿Cuál es el problema?',
  'warranty.send': 'Enviar solicitud',
  'warranty.sent': 'Su solicitud fue enviada. Su equipo le responderá en la pestaña Chat.',
  'warranty.failed': 'No se pudo enviar su solicitud.',
  'warranty.notYet': 'Las solicitudes de garantía se abren cuando el proyecto termina. Mientras tanto, use la pestaña Chat para lo que necesite.',
  'warranty.mine': 'Mis solicitudes',
  'warranty.st.open': 'Recibida',
  'warranty.st.scheduled': 'Visita agendada',
  'warranty.st.in_progress': 'En proceso',
  'warranty.st.resolved': 'Resuelta',
  'warranty.st.rejected': 'No cubierta',
  'warranty.visit': 'Visita: {date}',
  'warranty.sentOn': 'Enviada el {date}',

  'chat.loading': 'Cargando conversación…',
  'chat.empty': 'Todavía no hay mensajes: ¡salude a su equipo!',
  'chat.attach': 'Adjuntar un archivo',
  'chat.placeholder': 'Escriba a su equipo…',
  'chat.attached': 'Adjunto: {name}',
  'chat.failed': 'No se pudo enviar su mensaje.',

  'profile.seo': 'Mi perfil',
  'profile.title': 'Mi perfil',
  'profile.sub': 'Mantenga sus datos al día y elija cómo quiere que le avisemos.',
  'profile.contact': 'Datos de contacto',
  'profile.firstName': 'Nombre',
  'profile.lastName': 'Apellido',
  'profile.company': 'Empresa (opcional)',
  'profile.phone': 'Teléfono',
  'profile.phone2': 'Otro teléfono',
  'profile.address': 'Dirección',
  'profile.city': 'Ciudad',
  'profile.state': 'Estado',
  'profile.zip': 'Código postal',
  'profile.emailNote': 'Para cambiar el correo con el que entra, contacte a su gerente de proyecto.',
  'profile.prefs': 'Avisos e idioma',
  'profile.notify': 'Enviarme un correo cuando haya avances, fotos nuevas o algo para firmar',
  'profile.saved': 'Su perfil se actualizó.',
  'profile.password': 'Cambiar contraseña',
  'profile.current': 'Contraseña actual',
  'profile.newPassword': 'Nueva contraseña (8+ caracteres)',
  'profile.confirmPassword': 'Confirmar nueva contraseña',
  'profile.changePassword': 'Actualizar contraseña',
  'profile.passwordSaved': 'Su contraseña cambió. Se cerró la sesión en los otros dispositivos.',
  'profile.passwordMismatch': 'Las contraseñas nuevas no coinciden.',
};

const DICTS = { en, es };

function storedLang() {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === 'es' || v === 'en' ? v : null;
  } catch {
    return null;
  }
}

function initialLang() {
  const stored = storedLang();
  if (stored) return stored;
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
}

const PortalI18nContext = createContext(null);

export function PortalI18nProvider({ children }) {
  const { client } = usePortalAuth();
  const [lang, setLangState] = useState(initialLang);

  // When the client signs in (or their profile changes), their saved portal
  // language wins. Adjusting state while rendering avoids an extra effect pass.
  const pref = client?.preferred_locale;
  const prefKey = client ? `${client.id}:${pref}` : null;
  const [syncedFor, setSyncedFor] = useState(null);
  if (prefKey !== syncedFor) {
    setSyncedFor(prefKey);
    if ((pref === 'es' || pref === 'en') && pref !== lang) setLangState(pref);
  }

  // A client who never picked a language keeps the one they signed in with,
  // and it is saved so portal e-mails use it too.
  const clientId = client?.id;
  const needsSave = Boolean(clientId) && pref !== 'es' && pref !== 'en';
  useEffect(() => {
    if (needsSave) portalApi.updateProfile({ preferred_locale: lang }).catch(() => {});
  }, [needsSave, clientId, lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { window.localStorage.setItem(STORAGE_KEY, lang); } catch { /* storage blocked */ }
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);
    if (client && client.preferred_locale !== next) {
      portalApi.updateProfile({ preferred_locale: next }).catch(() => {});
    }
  }, [client]);

  const value = useMemo(() => {
    const dict = DICTS[lang] || en;
    const locale = lang === 'es' ? 'es-US' : 'en-US';
    const t = (key, vars) => {
      let text = dict[key] ?? en[key] ?? key;
      if (vars) Object.entries(vars).forEach(([k, v]) => { text = text.replaceAll(`{${k}}`, String(v ?? '')); });
      return text;
    };
    const money = (value) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(Number(value || 0));
    // Plain YYYY-MM-DD dates are calendar days: read them as local midnight, not UTC.
    const toDate = (value) => (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value));
    const date = (value, opts) => (value ? toDate(value).toLocaleDateString(locale, opts) : '—');
    const dateTime = (value) => (value ? toDate(value).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }) : '—');
    const time = (value) => (value ? toDate(value).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' }) : '');
    return { lang, setLang, t, money, date, dateTime, time, locale };
  }, [lang, setLang]);

  return <PortalI18nContext.Provider value={value}>{children}</PortalI18nContext.Provider>;
}

export function usePortalI18n() {
  const ctx = useContext(PortalI18nContext);
  if (!ctx) throw new Error('usePortalI18n must be used within a PortalI18nProvider');
  return ctx;
}

/** EN / ES switch used in the portal header and on the login pages. */
export function LanguageSwitch({ className = '' }) {
  const { lang, setLang, t } = usePortalI18n();
  return (
    <div className={`portal-lang-switch ${className}`} role="group" aria-label={t('lang.label')}>
      {['en', 'es'].map((code) => (
        <button key={code} type="button" className={lang === code ? 'is-active' : ''} aria-pressed={lang === code} onClick={() => setLang(code)}>
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
