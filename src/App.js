import React, { useState, useEffect, useRef } from 'react';
import Login from './component/login';
import Dashboards from './component/Dashboard';
import { Layout, Menu, Button } from "antd";
import { HashRouter as Router, Routes, Route, NavLink, useLocation, useNavigate } from "react-router-dom";
import { LogoutOutlined, HomeOutlined, MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import Logo from './images/b.png';
import { menus } from './component/layout/menus';
import { iconMapper } from './component/layout/iconMapper';
import "./App.css";

//pages call 
import PatientSearch from './component/patientRegistration/patientSearch';
import BillCreate from './component/Pharmacy/BillCreate/createbill';
import BillCreateNew from './component/Pharmacy/BillCreate/createBillNew';
import Appointment from './component/billing/appointment_display';
import BillingItems from './component/billing/patient_bill';
import BillingItemsNew from './component/billing/patient_bill_new';
import PatientRegistration from './component/registration/patient_registration';
import PatientRegistrationNewDesign from './component/registration/patient_registration_new_design';
import LabReportForm from './component/lab/lab_entry_index';
import LabReportIndex from './component/lab/lab_report_index';



//    billing new pages 08-09-2025
import BillingAppointment from './component/billing/appointment_display';
import BillingOpenVisit from './component/billing/open_visit_list';
import BillingOpenVisitIp from './component/billing/open_visit_list_ip';
import BillingCloseVisit from './component/billing/close_visit_list';
import BillingCloseVisitIp from './component/billing/close_visit_list_ip';
import BillingCancelledPatient from './component/billing/cancelled_patient';
import BillingIpVisitBills from './component/billing/ip_visit_bills';
import BillingAppointmentBillsList from './component/billing/appointment_bills_list';
import BillingIpPrevOrderInfo from './component/billing/ip_prev_order_info';
import BillingDischargeSummary from './component/billing/discharge_summary';
import BillingDetailesEntry from './component/billing/previous_day';
import BillingRegOpenVisit from './component/registration/reg_open_visit_list';
import BillingRegOpenVisitIp from './component/registration/reg_open_visit_list_ip';
import BillingAppointmentReg from './component/registration/appointment_display_reg';


// Doctor Module   //   ---- 20-04-2026
import DoctorPatientList from './component/doctor/doctor_patient_list';
import PatientList from './component/doctor/patient_list';
import PatientListVital from './component/doctor/patient_list_vital';
import DoctorPrescriptionEntry from './component/doctor/doctor_prescription_entry';
import VisitVitalsEntry from './component/doctor/visit_vitals_entry';
import DoctorVisitReport from './component/doctor/doctor_visit_report';
import DoctorPatientAttendanceReport from './component/doctor/doctor_patient_attendance_report';

import PatientEntry from './component/doctor/PatientEntry';

// purchase vision ai upload   //   ---- 12-12-2025 
import PurchaseVisionAnalysis from './component/purchase/purchase_ai_upload';
import PharmacyEntryForm from './component/purchase/purchase_upload';


// ------------ 26-06-2026 NAVEEN
import BillingAppointmentNew from './component/billing/appointment_display_new';
//export const BASE_URL = 'http://127.0.0.1:8000/api';
//export const BASE_URL = 'http://192.168.1.105:82/smh/public/api';

// export const BASE_URL = 'http://smhapp:85/api';
// export const NODE_BASE_URL = 'http://smhapp:5000/api';

//export const BASE_URL = 'http://192.168.1.101:85/api';
//export const  BASE_URL  = '192.168.1.100:8080/smh/public/api';


// export const NODE_BASE_URL = 'https://apps.grssuite.com/nodeapptrinity/api';
// export const BASE_URL = 'https://apps.grssuite.com/lifemate/trinity/public/api';


//export const BASE_URL = 'http://localhost:8000/api';
//export const NODE_BASE_URL = 'http://localhost:5000/nodeapp/api';
export const PUBLIC_URL = '/grslifemate/public';

export const NODE_BASE_URL = 'https://apps.grssuite.com/nodeapp/api';
export const BASE_URL = 'https://apps.grssuite.com/grslifemate/public/api';

const AUTO_LOGOUT_TIME = 20 * 60 * 1000;

const { Header, Content, Footer, Sider } = Layout;

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <>
      <Routes>
        <Route path="/" element={<BillCreate />} />
        {/* // <Route path="/new_appointment/:patient_id/:visit_id" element={<Appointment />} />
          // <Route path="/Billing/Bill_items/:patient_id/:bill_id/:visit_id" element={<BillingItems />} /> */}

        {/* ----- 08-09-2025 ----- */}
        <Route path="/Billing/Bill_items/:patient_id/:bill_id/:visit_id" element={<BillingItems />} />
        <Route path="/Billing/Bill_items_new/:patient_id/:bill_id/:visit_id" element={<BillingItemsNew />} />
        <Route path="/Billing/Appointment/:patient_id/:visit_id" element={<BillingAppointment />} />
        <Route path="/Billing/Appointment_new/:patient_id" element={<BillingAppointmentNew />} />
        <Route path="/Billing/open_visit_list" element={<BillingOpenVisit />} />
        <Route path="/Billing/open_visit_list_ip" element={<BillingOpenVisitIp />} />
        <Route path="/Billing/close_visit_list" element={<BillingCloseVisit />} />
        <Route path="/Billing/close_visit_list_ip" element={<BillingCloseVisitIp />} />
        <Route path="/Billing/cancelled_patient" element={<BillingCancelledPatient />} />
        <Route path="/Billing/ip_visit_bills" element={<BillingIpVisitBills />} />
        <Route path="/Billing/appointment_bills_list/:patient_id/:visit_id" element={<BillingAppointmentBillsList />} />
        <Route path="/Billing/ipPrevOrderInfo/:patient_id" element={<BillingIpPrevOrderInfo />} />
        <Route path="/Billing/discharge_summary" element={<BillingDischargeSummary />} />
        <Route path="/Billing/bill_detailes_entry" element={<BillingDetailesEntry />} />
        <Route path="/Billing/open_visit_list_reg" element={<BillingRegOpenVisit />} />
        <Route path="/Billing/open_visit_list_ip_reg" element={<BillingRegOpenVisitIp />} />
        <Route path="/Billing/Appointment_reg/:patient_id/:visit_id" element={<BillingAppointmentReg />} />



        <Route path="/patient/search_patient" element={<PatientRegistration />} />
        <Route path="/patient/search_patient_new/:patient_id?" element={<PatientRegistrationNewDesign />} />


        {/* Doctor Module   //   ---- 20-04-2026  */}
        <Route path="/Doctor/patient_list" element={<DoctorPatientList />} />
        <Route path="/Doctor/patient_details" element={<PatientList />} />
        <Route path="/Doctor/patient_details_vital" element={<PatientListVital />} />
        <Route path="/Doctor/prescription_entry/:patient_id/:visit_id" element={<DoctorPrescriptionEntry />} />
        <Route path="/Doctor/visit_vitals_entry/:patient_id/:visit_id" element={<VisitVitalsEntry />} />
        <Route path="/Doctor/visit_report" element={<DoctorVisitReport />} />
        <Route path="/Doctor/attendance_report" element={<DoctorPatientAttendanceReport />} />

        {/* ----- 13-06-2026 ----- */}
        <Route path="/Doctor/PatientEntry" element={<PatientEntry />} />

        {/* ----- 08-01-2026 ----- */}
        <Route path="/Purchase/vision_analysis" element={<PurchaseVisionAnalysis />} />
        <Route path="/Purchase/purchaser_entry" element={<PharmacyEntryForm />} />




        <Route path="/Lab/Lab_Entry_index" element={<LabReportForm />} />
        <Route path="/Lab/Lab_Report_Index" element={<LabReportIndex />} />
      </Routes>
    </>
  );
}

export default App;