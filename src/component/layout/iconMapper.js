// iconMapper.js
import { AppstoreOutlined, UserOutlined } from "@ant-design/icons";
import { BiSolidUserDetail } from "react-icons/bi";
import { FaMoneyBillTransfer } from "react-icons/fa6";
import { FaFileInvoice } from "react-icons/fa6";
import { ImLab } from "react-icons/im";

export const iconMapper = {
  dashboard: <AppstoreOutlined />,
  user: <UserOutlined />,
  'add-patient': <BiSolidUserDetail />,
  Pharmacy_Bill: <FaMoneyBillTransfer />,
  Billing_Bill_New: <FaFileInvoice />,
  Lab_Report_Index: <ImLab />,
};
