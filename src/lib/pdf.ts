'use client';

import type { Appointment, PaymentRecord } from './types';

export async function downloadConsultationInvoicePdf(
  appointment: Partial<Appointment>,
  payment?: Partial<PaymentRecord> | null
) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header architectural pine band
  doc.setFillColor(44, 46, 42);
  doc.rect(0, 0, pageWidth, 108, 'F');

  doc.setTextColor(250, 247, 238);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('MeridianMD Health', 44, 48);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Telehealth & Specialist Care Consultation Invoice', 44, 68);
  doc.text('Verified Digital Healthcare Receipt', 44, 84);

  // Paid Stamp
  const isPaid = (payment?.status || appointment.paymentStatus) === 'Paid';
  doc.setFillColor(isPaid ? 22 : 184, isPaid ? 101 : 107, isPaid ? 78 : 53);
  doc.roundedRect(pageWidth - 150, 34, 106, 32, 4, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(isPaid ? 'PAID' : 'UNPAID', pageWidth - 97, 54, { align: 'center' });

  // Reference metadata
  let y = 142;
  doc.setTextColor(18, 32, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Invoice & Booking Details', 44, y);
  doc.text('Specialist Credentials', 320, y);

  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(75, 95, 91);

  const leftRows = [
    `Booking Ref: ${appointment.bookingRef || payment?.bookingRef || 'N/A'}`,
    `Transaction ID: ${payment?.transactionId || appointment.transactionId || 'Pending'}`,
    `Gateway: ${payment?.gateway || 'Stripe'} (${payment?.cardType || 'Card Checkout'})`,
    `Issued On: ${new Date(payment?.paidAt || payment?.createdAt || Date.now()).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}`,
  ];

  const rightRows = [
    `Specialist: ${appointment.doctorName || payment?.doctorName || 'N/A'}`,
    `Department: ${appointment.department || payment?.department || 'Specialist Care'}`,
    `Registration No.: ${appointment.doctorLicenseNumber || 'BMDC Verified'}`,
    `Clinic: ${appointment.clinicName || 'MeridianMD Partner Clinic'}`,
  ];

  leftRows.forEach((line, idx) => doc.text(line, 44, y + idx * 17));
  rightRows.forEach((line, idx) => doc.text(line, 320, y + idx * 17));

  y += 96;
  doc.setDrawColor(220, 216, 204);
  doc.line(44, y, pageWidth - 44, y);

  // Patient & Consultation Slot box
  y += 24;
  doc.setTextColor(18, 32, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Patient & Appointment Schedule', 44, y);

  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(75, 95, 91);
  doc.text(`Patient: ${appointment.patientName || payment?.patientName || 'MeridianMD Patient'}`, 44, y);
  doc.text(`Email: ${appointment.patientEmail || payment?.patientEmail || ''}`, 320, y);
  y += 18;
  doc.text(`Appointment Date: ${appointment.date || 'Scheduled'}`, 44, y);
  doc.text(`Time Slot: ${appointment.timeSlot || 'Confirmed Slot'} (${appointment.mode || 'In-Person'})`, 320, y);

  // Fee Breakdown Table
  y += 38;
  doc.setFillColor(245, 244, 239);
  doc.rect(44, y, pageWidth - 88, 28, 'F');
  doc.setTextColor(18, 32, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Description', 56, y + 18);
  doc.text('Mode', 330, y + 18);
  doc.text('Amount (BDT)', pageWidth - 56, y + 18, { align: 'right' });

  const fee = Number(payment?.amount ?? appointment.fee ?? 0);
  y += 44;
  doc.setFont('helvetica', 'normal');
  doc.text(`${appointment.department || payment?.department || 'Specialist'} Consultation — ${appointment.doctorName || payment?.doctorName || ''}`, 56, y);
  doc.text(appointment.mode || 'Consultation', 330, y);
  doc.text(`BDT ${fee.toLocaleString()}`, pageWidth - 56, y, { align: 'right' });

  y += 24;
  doc.text('MeridianMD Digital Platform & Verification Fee', 56, y);
  doc.text('Included', 330, y);
  doc.text('BDT 0', pageWidth - 56, y, { align: 'right' });

  y += 18;
  doc.setDrawColor(14, 63, 59);
  doc.line(310, y, pageWidth - 44, y);

  y += 22;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(14, 63, 59);
  doc.text('Total Paid', 330, y);
  doc.text(`BDT ${fee.toLocaleString()}`, pageWidth - 56, y, { align: 'right' });

  // Footer disclaimer
  const footerY = 760;
  doc.setDrawColor(220, 216, 204);
  doc.line(44, footerY - 16, pageWidth - 44, footerY - 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(110, 125, 121);
  doc.text(
    'This is an electronically verified MeridianMD Health consultation receipt. For clinical support contact care@meridianmd.health.',
    44,
    footerY
  );
  doc.text('MeridianMD Telehealth Ecosystem • Gulshan-2, Dhaka, Bangladesh', 44, footerY + 14);

  const fileRef = appointment.bookingRef || payment?.transactionId || 'invoice';
  doc.save(`MeridianMD-Invoice-${fileRef}.pdf`);
}

export async function downloadPrescriptionPdf(appointment: Appointment) {
  if (!appointment.prescription) return;
  const rx = appointment.prescription;
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(44, 46, 42);
  doc.rect(0, 0, pageWidth, 106, 'F');
  doc.setTextColor(252, 251, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(appointment.doctorName, 44, 44);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`${appointment.department} • ${appointment.clinicName}`, 44, 64);
  doc.text(`Medical Reg.: ${rx.licenseNumber || appointment.doctorLicenseNumber || 'BMDC Verified'}`, 44, 80);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Rx DIGITAL PRESCRIPTION', pageWidth - 44, 52, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Ref: ${rx.rxId}`, pageWidth - 44, 70, { align: 'right' });

  let y = 136;
  doc.setTextColor(18, 32, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(`Patient: ${appointment.patientName}`, 44, y);
  doc.text(`Date: ${appointment.date} (${appointment.mode})`, pageWidth - 44, y, { align: 'right' });

  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(75, 95, 91);
  doc.text(`Email: ${appointment.patientEmail}`, 44, y);
  if (rx.followUpDate) {
    doc.text(`Follow-up Recommended: ${rx.followUpDate}`, pageWidth - 44, y, { align: 'right' });
  }

  y += 28;
  doc.setFillColor(245, 244, 239);
  doc.roundedRect(44, y, pageWidth - 88, 52, 4, 4, 'F');
  doc.setTextColor(14, 63, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Clinical Diagnosis', 56, y + 18);
  doc.setTextColor(18, 32, 30);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(rx.diagnosis, 56, y + 36, { maxWidth: pageWidth - 112 });

  y += 78;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(14, 63, 59);
  doc.text('Prescribed Medications & Regimen', 44, y);
  y += 16;

  rx.medications.forEach((med, idx) => {
    doc.setDrawColor(220, 216, 204);
    doc.line(44, y, pageWidth - 44, y);
    y += 18;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(18, 32, 30);
    doc.text(`${idx + 1}. ${med.name}`, 44, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(75, 95, 91);
    doc.text(`${med.dosage}  |  ${med.frequency}  |  ${med.duration}`, 56, y + 15);
    if (med.instructions) {
      doc.text(`Note: ${med.instructions}`, 56, y + 29, { maxWidth: pageWidth - 112 });
      y += 42;
    } else {
      y += 28;
    }
  });

  if (rx.consultationNotes) {
    y += 16;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(14, 63, 59);
    doc.text('Consultation & Lifestyle Notes', 44, y);
    y += 16;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(18, 32, 30);
    const wrapped = doc.splitTextToSize(rx.consultationNotes, pageWidth - 88);
    doc.text(wrapped, 44, y);
  }

  const footerY = 760;
  doc.setDrawColor(220, 216, 204);
  doc.line(44, footerY - 16, pageWidth - 44, footerY - 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(110, 125, 121);
  doc.text(
    `Digitally signed by ${rx.issuedBy} (${rx.licenseNumber || 'Verified Specialist'}) via MeridianMD Telehealth.`,
    44,
    footerY
  );
  doc.save(`MeridianMD-Prescription-${rx.rxId}.pdf`);
}
