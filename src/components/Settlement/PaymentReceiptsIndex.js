import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Spin, Modal, Typography, Avatar, Select, DatePicker } from 'antd';
import { EditOutlined, UserAddOutlined, FilePdfOutlined } from '@ant-design/icons';
import { Payments as PaymentsIcon } from '@mui/icons-material';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress } from '@mui/material';
import axios from 'axios';
import moment from 'moment';
import { BASE_URL } from "../../App.js";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"

import { useConfig } from "../Includes/ConfigProvider";

const { Text, Link } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function PaymentReceipts() {

    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const [InputDetails, setInputDetails] = useState({ PartyType: null, Party: null, Mode: null, Amount: null, ModeOfPayment: null, Date: null, LedgerCode: null, Narration: null });

    const [BankDetails, setBankDetails] = useState({ BankTransactionType: null, UPIID: null, NEFTID: null, ChequeNo: null, ChequeDate: null, TransactionID: null });

    const [PartyListData, setPartyListData] = useState([]);
    const [CashBankList, setCashBankList] = useState([]);
    const [PreviousDateAllowCount, setPreviousDateAllowCount] = useState(0);

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');
    const UserName = localStorage.getItem('UserName');

    const config = useConfig();
    const { MainMenuShowing } = config;

    const PartyType_Ref = useRef();
    const Party_Ref = useRef();
    const Mode_Ref = useRef();
    const Amount_Ref = useRef();
    const ModeOfPayment_Ref = useRef();
    const Date_Ref = useRef();
    const AddBTN_Ref = useRef();
    const ChequeNo_Ref = useRef();
    const ChequeDate_Ref = useRef();
    const TransactionID_Ref = useRef();

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    useEffect(() => {
        PartyType_Ref.current?.focus();
        CashBankLoad();
        PreviousDateConfig();
    }, []);

    useEffect(() => {
        setInputDetails(prevDetails => ({
            ...prevDetails,
            Mode: prevDetails.PartyType === "Supplier" ? "payment" : (prevDetails.PartyType === "Expense" ? "payment" : "receipt")
        }));
    }, [InputDetails.PartyType]);

    const CashBankLoad = (value) => {
        setSpinning(true);

        const data = { type: "CashBankLoad" }

        axios.post(BASE_URL + '/SettlementEntryApi', data)
            .then(response => {
                setCashBankList(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };


    const PreviousDateConfig = (value) => {
        setSpinning(true);

        const data = { type: "PreviousDateAllowCount" }

        axios.post(BASE_URL + '/SettlementEntryApi', data)
            .then(response => {
                setPreviousDateAllowCount(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const PartyListLoad = (value) => {
        setSpinning(true);

        const data = {
            type: "PartyList",
            PartyType: value
        }

        axios.post(BASE_URL + '/SettlementEntryApi', data)
            .then(response => {
                setPartyListData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const handleAddClick = () => {
        setSpinning(true);

        if (!InputDetails.PartyType || !InputDetails.Party || !InputDetails.Mode || !InputDetails.Amount || !InputDetails.ModeOfPayment || !InputDetails.Date) {
            AlertMsg("warning", "Fill All Required Fields Before Submit Button Click.!", 1);
            setSpinning(false);
            return false;
        } else if (!InputDetails.Narration) {
            AlertMsg("warning", "Fill The Narration Before Submit Button Click.!", 1);
            setSpinning(false);
            return false;
        }

        const splitModeOfPayment = (InputDetails.ModeOfPayment).split("^");

        if (splitModeOfPayment === "Bank") {
            if (!BankDetails.TransactionID) {
                AlertMsg("warning", "Fill TransactionID Before Submit Button Click.!", 1);
                setSpinning(false);
                return false;
            }
        }

        const data = {
            type: "AdvanceAmountInsert",
            PartyType: InputDetails.PartyType,
            Party: InputDetails.Party,
            Mode: InputDetails.Mode,
            Amount: InputDetails.Amount,
            ModeOfPayment: splitModeOfPayment[0],
            LedgerCode: InputDetails.LedgerCode,
            Narration: InputDetails.Narration,
            BankTransactionType: BankDetails.BankTransactionType,
            UPIID: BankDetails.UPIID,
            NEFTID: BankDetails.NEFTID,
            ChequeNo: BankDetails.ChequeNo,
            ChequeDate: BankDetails.ChequeDate,
            TransactionID: BankDetails.TransactionID,
            Date: InputDetails.Date,
            UserID: UserID,
        }

        axios.post(BASE_URL + '/SettlementEntryApi', data)
            .then(response => {

                AlertMsg("success", response.data.message.msg, 2);
                const data = response.data.message.data;
                const CompanyDetails = response.data.message.CompanyDetails[0];

                if (InputDetails.PartyType === "Supplier") {
                    PaymentGivenBill(CompanyDetails, data);
                } else if (InputDetails.PartyType === "Customer") {
                    PaymentReceivedBill(CompanyDetails, data);
                } else {
                    navigate(-1);
                }

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const handleKeyDown = (e, nextRef, prevRef, isButton) => {
        if (isButton) {
            if (e.key === 'ArrowRight' && nextRef) {
                e.preventDefault();
                nextRef.current?.focus();
            } else if (e.key === 'ArrowLeft' && prevRef) {
                e.preventDefault();
                prevRef.current?.focus();
            }
        } else {
            if (e.key === 'Enter' && !e.shiftKey && nextRef) {
                e.preventDefault();
                nextRef.current?.focus();
            } else if (e.key === 'Enter' && e.shiftKey && prevRef) {
                e.preventDefault();
                prevRef.current?.focus();
            }
        }
    };

    const PaymentReceivedBill = (CompanyDetails, data) => {

        let Amount = Number(data.Amount || 0).toFixed(2);
        const doc = new jsPDF();

        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.2);

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 105, 10, { align: "center" });

        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.text(`${CompanyDetails.Address || '-'}, Ph.No: ${CompanyDetails.Phone || '-'} / ${CompanyDetails.Mobile || '-'}`, 105, 15, { align: "center" });
        doc.text(`GST In: ${CompanyDetails.GST_No || '-'}`, 105, 20, { align: "center" });
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 25, 200, 25);

        // === HEADER ===
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(92, 92, 92);
        if (data.PaymentMethod === "CASH") {
            doc.text("Cash Receipt", 105, 35, { align: "center" });
        } else {
            doc.text("Bank Receipt", 105, 35, { align: "center" });
        }
        // doc.text("Cash Receipt", 105, 35, { align: "center" });

        doc.setFontSize(9);
        doc.setFont("helvetica", "italic");
        doc.setTextColor(0, 0, 0);
        doc.text(`Receipt No: ${data.ReceiptNo || '-'}`, 15, 40, { align: "left" });
        doc.text(`Date: ${data.Date || '-'}`, 160, 40, { align: "left" });

        // === RECEIVED FROM ===
        doc.setFontSize(9);
        doc.setFont("helvetica", "italic");
        doc.text("Received From:", 15, 50);
        doc.text(`${data.Name || '-'}`, 43, 50);
        doc.setLineWidth(0.2).line(43, 51, 120, 51);

        // === AMOUNT SECTION ===
        doc.setFont("helvetica", "italic");
        doc.text("Amount :", 143, 50, { align: "right" });
        doc.text(`${Amount}`, 150, 50);
        doc.roundedRect(145, 45, 50, 7, 0, 0);

        const amountInWords = numberToWords(`${Amount}`);

        doc.setFont("helvetica", "italic");
        doc.text("Amount (in words):", 15, 60);
        doc.text(amountInWords, 50, 60);
        doc.setLineWidth(0.2).line(50, 61, 180, 61);

        // === PAYMENT FOR ===
        doc.setFont("helvetica", "italic");
        doc.text("For Payment of:", 15, 68);
        doc.text(`${data.ForPayment}`, 45, 68);
        doc.setLineWidth(0.2).line(45, 69, 110, 69);


        if (data.PaymentMethod === "CASH") {
            doc.setLineWidth(0.5).line(55, 75, 63, 75); //Bank
        } else {
            doc.setLineWidth(0.5).line(45, 75, 52, 75); //Cash
        }

        // === PAYMENT METHOD ===
        doc.setFont("helvetica", "italic");
        doc.text("Payment Method:", 15, 76);


        if (data.BankType === "Bank") {
            doc.text("Cash | Bank", 45, 76);
        } else if (data.BankType === "Cheque") {
            doc.text("Cash | Bank (Cheque)", 45, 76);
        } else if (data.BankType === "NEFT") {
            doc.text("Cash | Bank (NEFT)", 45, 76);
        } else if (data.BankType === "UPI") {
            doc.text("Cash | Bank (UPI)", 45, 76);
        } else {
            doc.text("Cash | Bank", 45, 76);
        }

        // if (data.PaymentMethod === "Cash") {
        //     doc.setLineWidth(0.5).line(55, 75, 66, 75);
        //     doc.setLineWidth(0.5).line(68, 75, 76, 75);
        // } else {
        //     if (data.BankType === "Cheque") {
        //         doc.setLineWidth(0.5).line(45, 75, 52, 75);
        //         doc.setLineWidth(0.5).line(68, 75, 76, 75);
        //     } else if (data.BankType === "Bank") {
        //         doc.setLineWidth(0.5).line(45, 75, 52, 75);
        //         doc.setLineWidth(0.5).line(55, 75, 66, 75);
        //     }
        // }

        // // === PAYMENT METHOD ===
        // doc.setFont("helvetica", "italic");
        // doc.text("Payment Method:", 15, 76);
        // doc.text("Cash | Cheque | Bank", 45, 76);

        // === RECEIVED BY ===
        doc.setFont("helvetica", "italic");
        doc.text("Received By:", 15, 84);
        doc.text(`${data.ReceivedBy}`, 40, 84);
        doc.setLineWidth(0.2).line(40, 85, 110, 85);

        // === FOOTER SIGNATURE ===
        doc.setFont("helvetica", "italic");
        doc.setFontSize(9);
        doc.text("Signature:", 15, 92);
        doc.line(35, 94, 110, 94);

        // === ACCOUNT SUMMARY TABLE ===
        const NewBillTotal = Number(data.BillTotal || 0).toFixed(2);
        const NewAdvanceBalance = (Number(data.AdvanceBalance || 0) - Amount).toFixed(2);
        const NewTotalBalance = (Number(NewBillTotal) - (Number(data.AdvanceBalance)) || 0).toFixed(2);

        doc.roundedRect(115, 66, 80, 25, 2, 2);
        doc.text("Bill Total:", 120, 72);
        doc.text(`${NewBillTotal}`, 185, 72, { align: "right" });
        doc.text("Received Amt:", 120, 78);
        doc.text(`${Amount}`, 185, 78, { align: "right" });
        doc.text("Advance Balance:", 120, 84);
        doc.text(`${NewAdvanceBalance}`, 185, 84, { align: "right" });
        doc.text("Total Balance:", 120, 90);
        doc.text(`${NewTotalBalance}`, 185, 90, { align: "right" });

        // === FINAL LINE ====
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 100, 200, 100);

        // === Show PDF ===
        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
        navigate('/CustomerCollection')
    };

    const PaymentGivenBill = (CompanyDetails, data) => {

        let Amount = Number(data.Amount || 0).toFixed(2);
        const doc = new jsPDF();

        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.2);

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 105, 10, { align: "center" });

        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.text(`${CompanyDetails.Address || '-'}, Ph.No: ${CompanyDetails.Phone || '-'} / ${CompanyDetails.Mobile || '-'}`, 105, 15, { align: "center" });
        doc.text(`GST In: ${CompanyDetails.GST_No || '-'}`, 105, 20, { align: "center" });
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 25, 200, 25);

        // === HEADER ===
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(92, 92, 92);

        if (data.PaymentMethod === "CASH") {
            doc.text("Cash Payment", 105, 35, { align: "center" });
        } else {
            doc.text("Bank Payment", 105, 35, { align: "center" });
        }
        // doc.text("Cash Payment", 105, 35, { align: "center" });

        doc.setFontSize(9);
        doc.setFont("helvetica", "italic");
        doc.setTextColor(0, 0, 0);
        doc.text(`Receipt No: ${data.ReceiptNo || '-'}`, 15, 40, { align: "left" });
        doc.text(`Date: ${data.Date || '-'}`, 160, 40, { align: "left" });

        // === RECEIVED FROM ===
        doc.setFontSize(9);
        doc.setFont("helvetica", "italic");
        doc.text("Given To:", 15, 50);
        doc.text(`${data.Name || '-'}`, 43, 50);
        doc.setLineWidth(0.2).line(43, 51, 120, 51);

        // === AMOUNT SECTION ===
        doc.setFont("helvetica", "italic");
        doc.text("Amount :", 143, 50, { align: "right" });
        doc.text(`${Amount}`, 150, 50);
        doc.roundedRect(145, 45, 50, 7, 0, 0);

        const amountInWords = numberToWords(`${Amount}`);

        doc.setFont("helvetica", "italic");
        doc.text("Amount (in words):", 15, 60);
        doc.text(amountInWords, 50, 60);
        doc.setLineWidth(0.2).line(50, 61, 180, 61);

        // === PAYMENT FOR ===
        doc.setFont("helvetica", "italic");
        doc.text("For Payment of:", 15, 68);
        doc.text(`${data.ForPayment}`, 45, 68);
        doc.setLineWidth(0.2).line(45, 69, 110, 69);


        if (data.PaymentMethod === "CASH") {
            doc.setLineWidth(0.5).line(55, 75, 63, 75); //Bank
        } else {
            doc.setLineWidth(0.5).line(45, 75, 52, 75); //Cash
        }

        // === PAYMENT METHOD ===
        doc.setFont("helvetica", "italic");
        doc.text("Payment Method:", 15, 76);


        if (data.BankType === "Bank") {
            doc.text("Cash | Bank", 45, 76);
        } else if (data.BankType === "Cheque") {
            doc.text("Cash | Bank (Cheque)", 45, 76);
        } else if (data.BankType === "NEFT") {
            doc.text("Cash | Bank (NEFT)", 45, 76);
        } else if (data.BankType === "UPI") {
            doc.text("Cash | Bank (UPI)", 45, 76);
        } else {
            doc.text("Cash | Bank", 45, 76);
        }

        // if (data.PaymentMethod === "CASH") {
        //     doc.setLineWidth(0.5).line(55, 75, 66, 75);
        //     doc.setLineWidth(0.5).line(68, 75, 76, 75);
        // } else {
        //     if (data.BankType === "Cheque") {
        //         doc.setLineWidth(0.5).line(45, 75, 52, 75);
        //         doc.setLineWidth(0.5).line(68, 75, 76, 75);
        //     } else if (data.BankType === "Bank") {
        //         doc.setLineWidth(0.5).line(45, 75, 52, 75);
        //         doc.setLineWidth(0.5).line(55, 75, 66, 75);
        //     }
        // }

        // // === PAYMENT METHOD ===
        // doc.setFont("helvetica", "italic");
        // doc.text("Payment Method:", 15, 76);
        // doc.text("Cash | Cheque | Bank", 45, 76);

        // === RECEIVED BY ===
        doc.setFont("helvetica", "italic");
        doc.text("Given By:", 15, 84);
        doc.text(`${data.ReceivedBy}`, 40, 84);
        doc.setLineWidth(0.2).line(40, 85, 110, 85);

        // === FOOTER SIGNATURE ===
        doc.setFont("helvetica", "italic");
        doc.setFontSize(9);
        doc.text("Signature:", 15, 92);
        doc.line(35, 94, 110, 94);

        // === ACCOUNT SUMMARY TABLE ===
        const NewBillTotal = Number(data.BillTotal || 0).toFixed(2);
        const NewAdvanceBalance = (Number(data.AdvanceBalance || 0) - Amount).toFixed(2);
        const NewTotalBalance = (Number(NewBillTotal) - (Number(data.AdvanceBalance)) || 0).toFixed(2);

        doc.roundedRect(115, 66, 80, 25, 2, 2);
        doc.text("Bill Total:", 120, 72);
        doc.text(`${NewBillTotal}`, 185, 72, { align: "right" });
        doc.text("Given Amt:", 120, 78);
        doc.text(`${Amount}`, 185, 78, { align: "right" });
        doc.text("Advance Balance:", 120, 84);
        doc.text(`${NewAdvanceBalance}`, 185, 84, { align: "right" });
        doc.text("Total Balance:", 120, 90);
        doc.text(`${NewTotalBalance}`, 185, 90, { align: "right" });

        // === FINAL LINE ====
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 100, 200, 100);

        // === Show PDF ===
        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
        navigate('/SupplierSettlement')
    };

    const numberToWords = (num) => {
        const ones = [
            "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
            "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
        ];
        const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

        if (num === 0) return "Zero Rupees Only";

        const convert = (n) => {
            if (n < 20) return ones[n];
            if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
            if (n < 1000) return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " and " + convert(n % 100) : "");
            if (n < 100000) return convert(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + convert(n % 1000) : "");
            if (n < 10000000) return convert(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + convert(n % 100000) : "");
            return convert(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + convert(n % 10000000) : "");
        };

        // Handling decimal values (paise)
        let [rupees, paise] = num.toString().split(".");
        rupees = parseInt(rupees);
        paise = paise ? parseInt(paise.padEnd(2, "0")) : 0; // Convert paise to 2 digits

        let words = convert(rupees) + " Rupees";
        if (paise > 0) {
            words += " and " + convert(paise) + " Paise";
        }

        return words + " Only";
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Payment And Receipts</b></h6>
                    </b>
                </Divider>
                <div className="row">
                    <div className="col-md-12 mt-3">
                        <Text><b>Select Party Type <span className="text-danger">*</span></b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Party Type"
                            showSearch
                            optionFilterProp="label"
                            value={InputDetails.PartyType}
                            onChange={(value) => {
                                setInputDetails(prevDetails => ({ ...prevDetails, PartyType: value }))
                                PartyListLoad(value);
                            }}
                            allowClear
                            required
                            ref={PartyType_Ref}
                            onKeyDown={(e) => handleKeyDown(e, Party_Ref, null, false)}
                        >
                            {(MainMenuShowing.Purchase === 1 || MainMenuShowing.Payments === 1) && (
                                <Option value={"Supplier"}>Creditor</Option>
                            )}
                            {(MainMenuShowing.Sales === 1 || MainMenuShowing.Payments === 1) && (
                                <Option value={"Customer"}>Debtor</Option>
                            )}
                            {MainMenuShowing.Payments === 1 && (
                                <Option value={"Expense"}>Expense</Option>
                            )}
                        </Select>
                    </div>
                    <div className="col-md-12 mt-3">
                        <Text><b>Select Party <span className="text-danger">*</span></b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Party"
                            showSearch
                            optionFilterProp="label"
                            value={InputDetails.Party}
                            onChange={(value) => { setInputDetails(prevDetails => ({ ...prevDetails, Party: value })) }}
                            onSearch={(value) => { setInputDetails(prevDetails => ({ ...prevDetails, Party: value })) }}
                            allowClear='true'
                            required
                            ref={Party_Ref}
                            onKeyDown={(e) => handleKeyDown(e, Mode_Ref, PartyType_Ref, false)}
                        >
                            {PartyListData && PartyListData.length > 0 ? (
                                PartyListData.map((row) => (
                                    <Option key={row.id} value={row.id} label={row.name}>
                                        {row.name}
                                    </Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className="col-md-12 mt-3">
                        <Text><b>Mode <span className="text-danger">*</span></b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Mode"
                            showSearch
                            optionFilterProp="label"
                            value={InputDetails.Mode}
                            onChange={(value) => {
                                setInputDetails(prevDetails => ({ ...prevDetails, Mode: value }))
                            }}
                            allowClear
                            required
                            ref={Mode_Ref}
                            onKeyDown={(e) => handleKeyDown(e, Amount_Ref, Party_Ref, false)}
                        >
                            <Option value={"payment"}>Payment (Give)</Option>
                            {InputDetails.PartyType !== 'Expense' &&
                                <Option value={"receipt"}>Receipt (Received)</Option>
                            }
                        </Select>
                    </div>
                    <div className="col-md-12 mt-3">
                        <Text><b>Amount <span className="text-danger">*</span></b></Text>
                        <Input
                            placeholder="Amount"
                            allowClear
                            value={InputDetails.Amount}
                            onChange={(e) => {
                                const input = e.target.value;
                                const validFloat = input.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
                                setInputDetails(prevDetails => ({ ...prevDetails, Amount: validFloat }))
                            }}
                            ref={Amount_Ref}
                            onKeyDown={(e) => handleKeyDown(e, ModeOfPayment_Ref, Mode_Ref, false)}
                        />
                    </div>
                    <div className="col-md-12 mt-3">
                        <Text><b>Mode Of Payment <span className="text-danger">*</span></b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Mode Of Payment"
                            showSearch
                            optionFilterProp="label"
                            value={InputDetails.ModeOfPayment}
                            onChange={(value) => {
                                const splitItemName = value.split("^");
                                setInputDetails(prevDetails => ({ ...prevDetails, ModeOfPayment: value, LedgerCode: splitItemName[1] }));
                                setBankDetails({ ChequeNo: null, ChequeDate: null, TransactionID: null });
                            }}
                            allowClear
                            required
                            ref={ModeOfPayment_Ref}
                            onKeyDown={(e) => {
                                if (InputDetails.ModeOfPayment === "Bank") {
                                    handleKeyDown(e, ChequeNo_Ref, Amount_Ref, false);
                                } else {
                                    handleKeyDown(e, Date_Ref, Amount_Ref, false);
                                }
                            }}
                        >

                            {CashBankList && CashBankList.length > 0 ? (
                                CashBankList.map((row) => (
                                    <Option key={row.Value} value={row.Value} label={row.Value}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : (
                                <>
                                    <Option value={"CASH^A001001"}>Cash</Option>
                                    <Option value={"BANK^A002001"}>Bank</Option>
                                </>
                            )}

                            {/*  */}
                        </Select>
                    </div>
                    {(InputDetails.ModeOfPayment || '1^1').split("^")[0] === "BANK" && (
                        <>
                            <div className="col-md-4 mt-3">
                                <Text><b>Bank Payment Type <span className="text-danger">*</span></b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Bank Payment Type"
                                    showSearch
                                    optionFilterProp="label"
                                    value={BankDetails.BankTransactionType}
                                    onChange={(value) => {
                                        setBankDetails(prevDetails => ({ ...prevDetails, BankTransactionType: value, UPIID: null, NEFTID: null, ChequeNo: null, ChequeDate: null, TransactionID: null }));
                                    }}
                                    allowClear
                                    required
                                // ref={ModeOfPayment_Ref}
                                // onKeyDown={(e) => {
                                //     if (InputDetails.ModeOfPayment === "Bank") {
                                //         handleKeyDown(e, ChequeNo_Ref, Amount_Ref, false);
                                //     } else {
                                //         handleKeyDown(e, Date_Ref, Amount_Ref, false);
                                //     }
                                // }}
                                >

                                    <Option value={"NEFT"}>NEFT</Option>
                                    <Option value={"UPI"}>UPI</Option>
                                    <Option value={"CHEQUE"}>Cheque</Option>
                                </Select>
                            </div>

                            {BankDetails.BankTransactionType == "CHEQUE" && (
                                <>
                                    <div className="col-md-4 mt-3">
                                        <div className="row">
                                            <div className="col-md-6">
                                                <Text><b>Cheque No</b></Text>
                                                <Input
                                                    placeholder="Cheque No"
                                                    allowClear
                                                    value={BankDetails.ChequeNo}
                                                    onChange={(e) => {
                                                        const input = e.target.value;
                                                        const validFloat = input.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
                                                        setBankDetails(prevDetails => ({ ...prevDetails, ChequeNo: validFloat }))
                                                    }}
                                                    ref={ChequeNo_Ref}
                                                    onKeyDown={(e) => handleKeyDown(e, ChequeDate_Ref, ModeOfPayment_Ref, false)}
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <Text><b>Cheque Date</b></Text>
                                                <DatePicker
                                                    style={{ width: '100%' }}
                                                    placeholder="Cheque Date"
                                                    value={BankDetails.ChequeDate ? moment(BankDetails.ChequeDate).startOf('day') : null}
                                                    onChange={(date) => setBankDetails({ ...BankDetails, ChequeDate: date ? date.format('YYYY-MM-DD') : null })}
                                                    allowClear='true'
                                                    ref={ChequeDate_Ref}
                                                    onKeyDown={(e) => handleKeyDown(e, TransactionID_Ref, ChequeNo_Ref, false)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            {BankDetails.BankTransactionType == "NEFT" && (
                                <>
                                    <div className="col-md-4 mt-3">
                                        <Text><b>NEFT ID</b></Text>
                                        <Input
                                            placeholder="NEFT Id"
                                            allowClear
                                            value={BankDetails.NEFTID}
                                            onChange={(e) => {
                                                const input = e.target.value;
                                                setBankDetails(prevDetails => ({ ...prevDetails, NEFTID: input }))
                                            }}
                                        />
                                    </div>
                                </>
                            )}

                            {BankDetails.BankTransactionType == "UPI" && (
                                <>
                                    <div className="col-md-4 mt-3">
                                        <Text><b>UPI ID</b></Text>
                                        <Input
                                            placeholder="UPI Id"
                                            allowClear
                                            value={BankDetails.UPIID}
                                            onChange={(e) => {
                                                const input = e.target.value;
                                                setBankDetails(prevDetails => ({ ...prevDetails, UPIID: input }))
                                            }}
                                        />
                                    </div>
                                </>
                            )}

                            <div className="col-md-4 mt-3">
                                <Text><b>Transaction ID</b></Text>
                                <Input
                                    placeholder="Transaction ID"
                                    allowClear
                                    value={BankDetails.TransactionID}
                                    onChange={(e) => {
                                        const input = e.target.value;
                                        const validFloat = input.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
                                        setBankDetails(prevDetails => ({ ...prevDetails, TransactionID: validFloat }))
                                    }}
                                    ref={TransactionID_Ref}
                                    onKeyDown={(e) => handleKeyDown(e, Date_Ref, ChequeDate_Ref, false)}
                                />
                            </div>
                        </>
                    )}
                    <div className="col-md-12 mt-3">
                        <Text><b>Date <span className="text-danger">*</span></b></Text>
                        <DatePicker
                            style={{ width: '100%' }}
                            placeholder="Date"
                            value={InputDetails.Date ? moment(InputDetails.Date).startOf('day') : null}
                            onChange={(date) => setInputDetails({ ...InputDetails, Date: date ? date.format('YYYY-MM-DD') : null })}
                            allowClear='true'
                            disabledDate={(current) => {
                                if (!current) return false;
                                const today = moment().startOf('day');
                                const PreviousAgo = today.clone().subtract(PreviousDateAllowCount, 'days');
                                return current.isBefore(PreviousAgo, 'day');
                            }}
                            ref={Date_Ref}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const currentDate = moment().format('YYYY-MM-DD');
                                    setInputDetails({ ...InputDetails, Date: currentDate })
                                    AddBTN_Ref.current?.focus();
                                } else {
                                    if (InputDetails.ModeOfPayment === "Bank") {
                                        handleKeyDown(e, AddBTN_Ref, TransactionID_Ref, false);
                                    } else {
                                        handleKeyDown(e, AddBTN_Ref, ModeOfPayment_Ref, false);
                                    }
                                }
                            }}
                        />
                    </div>
                    <div className="col-md-12 mt-3">
                        <Text><b>Narration <span className="text-danger">*</span></b></Text>
                        <TextArea
                            placeholder="Enter Narration"
                            allowClear
                            rows={2}
                            value={InputDetails.Narration}
                            onChange={(e) => {
                                const input = e.target.value;
                                setInputDetails(prevDetails => ({ ...prevDetails, Narration: input }))
                            }}
                        // ref={Narration_Ref}
                        // onKeyDown={(e) => handleKeyDown(e, ModeOfPayment_Ref, Mode_Ref, false)}
                        />
                    </div>
                    <div className="col-md-12 mt-3">
                        <Button
                            type="primary"
                            block
                            onClick={handleAddClick}
                            ref={AddBTN_Ref}
                            onKeyDown={(e) => handleKeyDown(e, null, Date_Ref, true)}
                        >
                            <b>Add Amount</b>
                        </Button>
                    </div>
                </div>
            </div>
            <br /><br /><br />
        </>
    );
}