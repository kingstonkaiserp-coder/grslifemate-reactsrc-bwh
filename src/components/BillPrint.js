import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress, Chip } from '@mui/material';
import moment from 'moment';
import * as XLSX from 'xlsx';
import BackupIcon from '@mui/icons-material/Backup';
import axios from 'axios';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"
import Swal from 'sweetalert2'

import { BASE_URL } from "../App.js";
import { Input, Button, message, DatePicker, Select, Divider, Typography, Spin } from 'antd';


const { Text } = Typography;
const { Option } = Select;

export default function PaymentSettlementReport() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = React.useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [InputFields, setInputFields] = useState({ ModuleType: null, BillNo: null });
    const [BillNumbers, setBillNumbers] = useState([]);
    const UserType = localStorage.getItem('UserType');

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const ModuleChange = (value) => {
        setInputFields({
            ...InputFields,
            ModuleType: value,
            BillNo: null
        })
        setSpinning(true);

        if (value) {
            const data = {
                type: "ViewAllBillNumbers",
                ModuleType: value,
            }

            axios.post(BASE_URL + '/CommonApi', data)
                .then(response => {
                    setBillNumbers(response.data.message);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setSpinning(false);
        }

    }

    const handleViewClick = () => {
        setSpinning(true);
        if (!InputFields.ModuleType || !InputFields.BillNo) {
            messageApi.open({
                type: 'warning',
                content: 'Please fill in all fields.',
                duration: 2,
            });
            setSpinning(false);
            return;
        }

        const data = {
            type: "BillRePrint",
            ModuleType: InputFields.ModuleType,
            BillNo: InputFields.BillNo,
        }

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                const CompanyDetails = response.data.message.CompanyDetails[0];
                const Header = response.data.message.Header[0];
                const Trailer = response.data.message.Trailer;
                const dataArray = Array.isArray(Trailer) ? Trailer : [Trailer];

                if (InputFields.ModuleType === "Sales") {
                    const BankDetails = response.data.message.BankDetails;
                    const gstData = response.data.message.gstData;
                    const BillType = response.data.message.BillType;
                    const BillNo = response.data.message.BillNo;

                    // SalesPDF(CompanyDetails[0], Header[0], dataArray, InputFields.BillNo);
                    if (BillType === "CASH_BILL") {
                        CashBill(BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails);
                    } else if (BillType === "INVOICE_BILL") {
                        InvoiceBill(BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails);
                    }
                } else if (InputFields.ModuleType === "Purchase") {

                    PurchasePDF(CompanyDetails, Header, dataArray, InputFields.BillNo);

                } else if (InputFields.ModuleType === "Payments_Customer") {

                    const data = response.data.message.data;
                    PaymentCustomerBill(CompanyDetails, data);

                } else if (InputFields.ModuleType === "Payments_Supplier") {

                    const data = response.data.message.data;
                    PaymentSupplierBill(CompanyDetails, data);

                }

                AlertMsg("success", "Check The Downloads.!", 2);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                console.log(error);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const PurchasePDF = (CompanyDetails, Header, dataArray, BillNo) => {
        const doc = new jsPDF();

        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 105, 15, { align: "center" });

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(CompanyDetails.Address || '-', 105, 22, { align: "center" });
        doc.text(CompanyDetails.Address2 || '-', 105, 28, { align: "center" });
        doc.text(`Phone: ${CompanyDetails.Phone || '-'}, Mobile: ${CompanyDetails.Mobile || '-'}`, 105, 34, { align: "center" });
        doc.text(`Email: ${CompanyDetails.Email || '-'}`, 105, 40, { align: "center" });
        doc.text(`GST In: ${CompanyDetails.GST_No || '-'}`, 105, 46, { align: "center" });

        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(` ${BillNo}-Purchase Bill Copy`, 105, 56, { align: "center" });

        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.text("Supplier Details:", 15, 66);

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Name: ${Header.Name}`, 15, 72);
        doc.text(`Phone: ${Header.MobileNo}`, 15, 78);
        doc.text(`Address: ${Header.Address}`, 15, 84);

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Purchase No: ${Header.PONo}`, 150, 72, { align: "left" });
        doc.text(`Purchase Date: ${Header.PODate}`, 150, 78, { align: "left" });

        const tableColumn = ["S.No", "Item Name", "Qty", "Price", "Disc (%)", "Disc Value", "GST (%)", "GST Value", "Total"];
        const tableRows = [];

        let subtotal = 0;
        dataArray.forEach((row, index) => {
            tableRows.push([
                index + 1,
                row.itemName,
                Number(row.Qunatity),
                Number(row.Price).toFixed(2),
                Number(row.Discount_Percentage) + "%",
                Number(row.Discount_Value).toFixed(2),
                Number(row.IGST_percentage) + "%",
                Number(row.IGST_value).toFixed(2),
                Number(row.TOTAL).toFixed(2),
            ]);

            subtotal += row.TOTAL;
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 91,
            theme: "grid",
            styles: { fontSize: 8, cellPadding: 3, halign: "center" },
            headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 11, fontStyle: "bold", halign: "center" },
            columnStyles: {
                1: { halign: "left" },
                3: { halign: "right" },
                5: { halign: "right" },
                7: { halign: "right" },
                8: { halign: "right" },
            },
        });

        const finalY = doc.lastAutoTable.finalY + 10;
        const rightAlignX = 190;

        let summaryData = [];

        if (dataArray[0].RoundOff_Sign === "+") {
            summaryData = [
                ["Subtotal:", subtotal.toFixed(2)],
                ["Overall Discount:", `-${dataArray[0].Over_All_Discount}`],
                ["Other Charges:", dataArray[0].Additional_Charge],
                ["Round Off:", dataArray[0].RoundOff_Sign + "  " + dataArray[0].RoundOff_Value],
                ["Grand Total:", subtotal + (dataArray[0].RoundOff_Value + dataArray[0].Additional_Charge - dataArray[0].Over_All_Discount)],
            ];
        } else {
            summaryData = [
                ["Subtotal:", subtotal.toFixed(2)],
                ["Overall Discount:", `-${dataArray[0].Over_All_Discount}`],
                ["Other Charges:", dataArray[0].Additional_Charge],
                ["Round Off:", dataArray[0].RoundOff_Sign + "  " + dataArray[0].RoundOff_Value],
                ["Grand Total:", subtotal + (dataArray[0].Additional_Charge - (dataArray[0].RoundOff_Value + dataArray[0].Over_All_Discount))],
            ];
        }

        doc.setFontSize(8);
        doc.setFont("helvetica", "bold");

        summaryData.forEach(([label, value], index) => {
            doc.text(label, rightAlignX - 15, finalY + index * 8, { align: "right" });
            doc.text(`${value}`, rightAlignX, finalY + index * 8, { align: "right" });
        });

        // Terms & Conditions (Bottom Right)
        const termsY = finalY + 10;
        doc.setFontSize(10);
        doc.text("Terms & Conditions:", 20, termsY);
        doc.setFontSize(9);
        const terms = [
            "1. Goods once sold are not returnable.",
            "2. Payments should be made within due date.",
            "3. The company is not responsible for any damages after delivery.",
        ];
        terms.forEach((term, i) => {
            doc.text(term, 20, termsY + (i + 1) * 6);
        });

        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.text("Authorized Signature", rightAlignX - 50, finalY + 50);
        doc.line(rightAlignX - 50, finalY + 60, rightAlignX, finalY + 60);

        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    }

    const CashBill = (BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails) => {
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

        doc.text(`Customer: ${Header.FullName}`, 15, 30);
        doc.text(`Bill No: ${Header.SalesNo}`, 160, 30);
        doc.text(`GSTIN No./Ph.no: ${Header.GSTNo} / ${Header.MobileNo}`, 15, 35);
        let salesDate = new Date(Header.SalesDate);
        let formattedDate = salesDate.toLocaleDateString('en-GB');
        formattedDate = formattedDate.replace(/\//g, '-');

        doc.text(`${Header.SalesNo}`, 167, 20, { align: "left" });
        doc.text(`Date: ${formattedDate}`, 160, 35);
        // doc.text(`Date: ${Header.SalesDate}`, 160, 35);
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 40, 200, 40);

        // Draw Table Headers
        doc.setLineWidth(0.5).line(10, 40, 200, 40);
        doc.setFont("helvetica", "bold").text("SNO.", 12, 45);
        doc.text("HSN/SAC", 25, 45);
        doc.text("DESCRIPTION", 50, 45);
        doc.text("QTY", 120, 45);
        doc.text("UOM", 135, 45);
        doc.text("PRICE", 152, 45);
        doc.text("GST", 170, 45);
        doc.text("TOTAL", 192, 45);
        doc.line(10, 48, 200, 48);

        // Invoice Items
        let y = 52;
        let subtotal = 0;
        dataArray.forEach((item, index) => {
            doc.setFont("helvetica", "normal");
            doc.text(`${index + 1}`, 12, y);
            doc.text(`${item.HSN || '-'}`, 25, y);
            doc.text(`${item.itemName || '-'}`, 50, y);
            doc.text(`${item.Qunatity || 0}`, 120, y);
            doc.text(`${item.UOM || '-'}`, 135, y);
            let priceX = 160 - doc.getTextWidth(`${item.Price}`);
            let totalX = 200 - doc.getTextWidth(`${item.TOTAL}`);
            doc.text(`${item.Price || '-'}`, priceX, y);
            doc.text(`${item.IGST_percentage + "%" || '-'}`, 170, y);
            doc.text(`${item.TOTAL || '-'}`, totalX, y);
            y += 6;
            subtotal += item.TOTAL;
        });

        doc.line(10, y - 4, 200, y - 4);
        y += 2;

        let Ry = y;
        //Round-Off & Grand Total Section

        let RoundOff_Sign = dataArray[0].RoundOff_Sign;
        let RoundOff_Value = Number(dataArray[0].RoundOff_Value) || 0;
        let Over_All_Discount = Number(dataArray[0].Over_All_Discount) || 0;
        let Additional_Charge = Number(dataArray[0].Additional_Charge) || 0;
        let Final_Total = 0;

        Final_Total = (RoundOff_Sign === "+")
            ? (subtotal + (RoundOff_Value + Additional_Charge - Over_All_Discount))
            : (subtotal + (Additional_Charge - (RoundOff_Value + Over_All_Discount)));

        Final_Total = Final_Total.toFixed(2); // Convert to string only at the end

        // Round-off display
        doc.setFont("helvetica", "bold").text("RoundOff", 150, Ry);
        doc.setFont("helvetica", "normal").text(`(${RoundOff_Sign})  ${RoundOff_Value.toFixed(2)}`,
            200 - doc.getTextWidth(`(${RoundOff_Sign})  ${RoundOff_Value.toFixed(2)}`), Ry);
        Ry += 5;

        // Over All Discount display
        doc.setFont("helvetica", "bold").text("Over All Discount", 150, Ry);
        doc.setFont("helvetica", "normal").text(Over_All_Discount.toFixed(2),
            200 - doc.getTextWidth(Over_All_Discount.toFixed(2)), Ry);
        Ry += 5;

        // Other Charges display
        doc.setFont("helvetica", "bold").text("Other Charges", 150, Ry);
        doc.setFont("helvetica", "normal").text(Additional_Charge.toFixed(2),
            200 - doc.getTextWidth(Additional_Charge.toFixed(2)), Ry);
        Ry += 5;

        // Grand Total display
        doc.setFont("helvetica", "bold").text("Grand Total", 150, Ry);
        doc.setFont("helvetica", "normal").text(Final_Total,
            200 - doc.getTextWidth(Final_Total), Ry);


        // Define Table Widths
        const columnWidths = [20, 15, 20, 15, 20, 15];
        const tableWidth = columnWidths.reduce((a, b) => a + b, 0);

        doc.roundedRect(15, y - 3, tableWidth, 5 + gstData.length * 4, 2, 2);
        doc.setFont("helvetica", "bold");

        const headers = ["CGST %", "Value", "SGST %", "Value", "IGST %", "Value"];
        let x = 12;

        headers.forEach((header, index) => {
            doc.text(header, x + columnWidths[index] / 2, y, { align: "center" });
            x += columnWidths[index];
        });

        doc.setFont("helvetica", "normal");
        let dataY = y + 5;

        gstData.forEach((item) => {
            let x = 12;
            const values = [
                `${item.cgst}` + "%",
                `${(item.cgstValue || 0).toFixed(2)}`,
                `${item.sgst}` + "%",
                `${(item.sgstValue || 0).toFixed(2)}`,
                `${item.igst}` + "%",
                `${(item.igstValue || 0).toFixed(2)}`
            ]
            values.forEach((value, index) => {
                const alignOption = index % 2 === 0 ? "center" : "right";
                doc.text(value.toString(), x + columnWidths[index] / (alignOption === "center" ? 2 : 1.1), dataY, { align: alignOption });
                x += columnWidths[index];
            });
            dataY += 3;
            y += 3;
        });

        // Amount in Words
        y += 10;
        const amountInWords = numberToWords(`${Final_Total}`);

        doc.setFont("helvetica", "bold").text("Amount in Words:", 12, y);
        doc.setFont("helvetica", "normal").text(amountInWords, 40, y);

        y += 10;
        doc.text("Billed By / Packed By", 15, y);
        doc.setFont("helvetica", "normal");
        // doc.text("For", 210 / 2, y, { align: "center" });
        doc.text("For", 210 - 65, y);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 210 - 60, y);
        // y += 10;
        //doc.text(BillNo, 15, y);
        y += 15;
        doc.setFont("helvetica", "normal");
        doc.text("Authorised Signatory", 210 - 60, y);
        y += 10;
        doc.text("Thank You Visit Again", 210 / 2, y, { align: "center" });

        // doc.save("document.pdf");
        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const InvoiceBill = (BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails) => {
        const doc = new jsPDF();

        const pageWidth = 210;
        const pageHeight = 297;
        const margin = 5;

        // Draw border
        doc.setDrawColor(0);
        doc.setLineWidth(0.3);
        doc.rect(margin, margin, pageWidth - 2 * margin, pageHeight - 2 * margin);

        // FIRST ROW BOX
        doc.rect(5, 5, 130, 35);
        doc.rect(135, 5, 70, 35);
        doc.rect(135, 5, 70, 10);
        doc.rect(135, 15, 30, 25);

        // SECOND ROW BOX
        doc.rect(5, 40, 200, 25);
        doc.rect(5, 40, 200 / 2, 25);

        // THIRD ROW BOX
        doc.rect(5, 75, 200, 135);

        // FOURTH ROW BOX
        doc.rect(5, 235, 200, 50);

        // TABLE BOXS
        doc.rect(5, 65, 10, 145);
        doc.rect(5, 65, 30, 145);
        doc.rect(5, 65, 90, 145);
        doc.rect(5, 65, 105, 145);
        doc.rect(5, 65, 118, 145);
        doc.rect(5, 65, 133, 170);
        doc.rect(5, 65, 153, 170);
        doc.rect(5, 65, 163, 145);
        doc.rect(5, 65, 179, 170);

        // Add some text
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 8, 13);
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(`${CompanyDetails.Address || '-'}`, 8, 20);
        doc.text(`Ph.No: ${CompanyDetails.Phone || '-'} / ${CompanyDetails.Mobile || '-'}`, 8, 25);
        doc.text(`Email Id: ${CompanyDetails.Email || '-'}`, 8, 30);
        doc.text(`GSTIN: ${CompanyDetails.GST_No || '-'}`, 8, 35);

        doc.setFontSize(12);
        doc.text("INVOICE", 170, 11, { align: "center" });

        doc.setFontSize(8);
        doc.text("Invoice #", 163, 20, { align: "right" });
        doc.text("Date", 163, 26, { align: "right" });
        doc.text("Payment Terms", 163, 32, { align: "right" });
        doc.text("Ref No", 163, 38, { align: "right" });

        let salesDate = new Date(Header.SalesDate);
        let formattedDate = salesDate.toLocaleDateString('en-GB');
        formattedDate = formattedDate.replace(/\//g, '-');

        doc.text(`${Header.SalesNo}`, 167, 20, { align: "left" });
        doc.text(formattedDate, 167, 26, { align: "left" });
        // doc.text(`${Header.SalesDate}`, 167, 26, { align: "left" });
        doc.text(`${Header.PaymentType}`, 167, 32, { align: "left" });
        doc.text(`${Header.RefNo}`, 167, 38, { align: "left" });


        // BILL TO
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text("Bill To", 8, 45);
        doc.setFontSize(8);
        doc.text(`Mr/Ms ${Header.FullName}`, 8, 50);
        doc.setFont("helvetica", "normal");
        doc.text(`${Header.Address}. Phno : ${Header.MobileNo}`, 8, 55);
        doc.text(`GSTIN: ${Header.GSTNo}`, 8, 60);

        // SHIP TO
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text("Ship To", 108, 45);
        doc.setFontSize(8);
        doc.text(`Mr/Ms ${Header.ShippingName || '-'}`, 108, 50);
        doc.setFont("helvetica", "normal");
        doc.text(`${Header.ShippingAddress || '-'}. Phno : ${Header.ShippingMobile || '-'}`, 108, 55);


        // TABLE DATA 
        doc.setFontSize(7);
        let startX = 5;
        let startY = 60 + 5;
        let rowHeight = 5;
        let columnWidths = [10, 20, 60, 15, 13, 15, 20, 10, 15, 20];

        // Draw table borders
        let currentX = startX;
        let currentY = startY;
        let VALUEtotal = 0;
        let GSTtotal = 0;
        let subtotal = 0;

        const headers = ["S.No", "HSN/SAC", "DESCRIPTION", "QTY", "UOM", "PRICE", "VALUE", "GST", "GSTV", "TOTAL"];
        headers.forEach((header, i) => {
            let textX = currentX + (i === 2 ? 2 : columnWidths[i] / 2);
            let alignment = i === 2 ? "left" : (i >= 5 && [5, 6, 8, 9].includes(i)) ? "right" : "center";
            doc.text(header, alignment === "right" ? currentX + columnWidths[i] - 2 : textX, currentY + 7, { align: alignment });
            currentX += columnWidths[i];
        });

        let data = [];

        dataArray.forEach((item, index) => {
            data.push([
                `${(data.length + 1).toString()}`,
                `${item.HSN || '-'}`,
                `${item.itemName || '-'}`,
                `${(item.Qunatity || 0).toString()}`,
                `${item.UOM || '-'}`,
                `${(item.Price || 0).toFixed(2)}`,
                `${((item.Price || 0) * (item.Qunatity || 0)).toFixed(2)}`,
                `${item.IGST_percentage !== undefined ? item.IGST_percentage + '%' : '-'}`,
                `${(item.IGST_value || 0).toFixed(2)}`,
                `${(item.TOTAL || 0).toFixed(2)}`
            ]);
        });

        currentY += 10;
        data.forEach((row) => {
            currentX = startX;
            let rowHeightDynamic = rowHeight;

            row.forEach((cell, i) => {
                let textX = currentX + (i === 2 ? 2 : columnWidths[i] / 2);
                let alignment = i === 2 ? "left" : [5, 6, 8, 9].includes(i) ? "right" : "center";

                if (i === 2) {
                    let wrappedText = doc.splitTextToSize(cell, columnWidths[i] - 4);
                    doc.text(wrappedText, textX, currentY + 5, { align: "left" });
                    rowHeightDynamic = Math.max(rowHeightDynamic, wrappedText.length * rowHeight - 3);
                } else {
                    doc.text(cell, alignment === "right" ? currentX + columnWidths[i] - 2 : textX, currentY + 5, { align: alignment });
                }

                currentX += columnWidths[i];
            });

            currentY += rowHeightDynamic;

            VALUEtotal += parseFloat(row[6]) || 0;
            GSTtotal += parseFloat(row[8]) || 0;
            subtotal += parseFloat(row[9]) || 0;
        });


        let RoundOff_Sign = dataArray[0].RoundOff_Sign;
        let RoundOff_Value = Number(dataArray[0].RoundOff_Value) || 0;
        let Over_All_Discount = Number(dataArray[0].Over_All_Discount) || 0;
        let Additional_Charge = Number(dataArray[0].Additional_Charge) || 0;
        let Final_Total = 0;

        Final_Total = (RoundOff_Sign === "+")
            ? (subtotal + (RoundOff_Value + Additional_Charge - Over_All_Discount))
            : (subtotal + (Additional_Charge - (RoundOff_Value + Over_All_Discount)));


        VALUEtotal = VALUEtotal.toFixed(2);
        GSTtotal = GSTtotal.toFixed(2);
        subtotal = subtotal.toFixed(2);
        Final_Total = Final_Total.toFixed(2);

        doc.setFontSize(9);
        doc.text("Round Off:", 137, 215, { align: "right" });
        doc.text("Discount:", 137, 220, { align: "right" });
        doc.text("Other Charges:", 137, 225, { align: "right" });

        // VALUE TOTAL 
        doc.setFontSize(7);
        doc.text(`${VALUEtotal}`, 157, 233, { align: "right" });

        // GST TOTAL 
        doc.setFontSize(7);
        doc.text(`${GSTtotal}`, 182, 233, { align: "right" });

        // FINAL TOTAL 
        doc.setFontSize(7);
        doc.text(`(${RoundOff_Sign})  ${RoundOff_Value.toFixed(2)}`, 203, 215, { align: "right" });
        doc.text(Over_All_Discount.toFixed(2), 203, 220, { align: "right" });
        doc.text(Additional_Charge.toFixed(2), 203, 225, { align: "right" });
        doc.text(Final_Total, 203, 233, { align: "right" });


        // doc.text("Amount in Words: Three Thousand Three Hundred Forty Five Only", 8, 233);

        doc.setFontSize(8);
        const amountInWords = numberToWords(`${Final_Total}`);
        doc.setFont("helvetica", "bold").text("Amount in Words:", 8, 233);
        doc.setFont("helvetica", "normal").text(amountInWords, 33, 233);

        // GST BOX 
        // doc.roundedRect(12, 243, 90, 20, 2, 2);
        // BANK DETAILS BOX
        doc.roundedRect(130, 243, 70, 20, 2, 2);

        // GST DETAILS
        let GSTcolumnWidths = [13, 18, 13, 18, 13, 18];
        let GSTtableWidth = GSTcolumnWidths.reduce((a, b) => a + b, 0);

        let x = 15;
        let y = 243;

        // Draw rounded box
        doc.roundedRect(12, y, GSTtableWidth, 7 + gstData.length * 6, 2, 2);

        doc.setFont("helvetica", "bold");
        let GSTheaders = ["CGST %", "Value", "SGST %", "Value", "IGST %", "Value"];
        let headerX = 12;
        let headerY = y + 5;

        GSTheaders.forEach((header, index) => {
            doc.text(header, headerX + GSTcolumnWidths[index] / 2, headerY, { align: "center" });
            headerX += GSTcolumnWidths[index];
        });

        // Print data inside the box
        doc.setFont("helvetica", "normal");
        let dataY = y + 10;

        gstData.forEach((item) => {
            let x = 12;
            const values = [
                `${item.cgst}%`,
                `${(item.cgstValue || 0).toFixed(2)}`,
                `${item.sgst}%`,
                `${(item.sgstValue || 0).toFixed(2)}`,
                `${item.igst}%`,
                `${(item.igstValue || 0).toFixed(2)}`
            ];

            values.forEach((value, index) => {
                let alignOption = index % 2 === 0 ? "center" : "right";
                let textX = alignOption === "right"
                    ? x + GSTcolumnWidths[index] - 3
                    : x + GSTcolumnWidths[index] / 2;
                doc.text(value, textX, dataY, { align: alignOption });
                x += GSTcolumnWidths[index];
            });

            dataY += 6;
        });


        // BANK DETAILS
        doc.text("Bank   :", 132, 248);
        doc.text("Acc.No :", 132, 254);
        doc.text("IFSC   :", 132, 260);
        doc.text(`${BankDetails.BankName}`, 145, 248);
        doc.text(`${BankDetails.AccCode}`, 145, 254);
        doc.text(`${BankDetails.IFSC}`, 145, 260);

        // DECLARATION
        doc.setFontSize(8);
        doc.text("DECLARATION", 10, 273);
        doc.text("We declare that this invoice shows the actual price of the", 10, 278);
        doc.text("goods described and that all particulars are true and correct", 10, 283);

        // doc.text("For", 115, 273);
        // doc.text(CompanyDetails.Company_Name || '-', 145, 273);
        doc.text("For", 140, 269);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 145, 269);
        doc.setFont("helvetica", "normal");

        doc.text("AUTHORIZED SIGNATORY", 170, 283, { align: "center" });

        doc.setFontSize(8);
        doc.text("This is Computer Generated Invoice", 105, 289, { align: "center" });

        // doc.save("invoice.pdf");
        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    }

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

    const PaymentCustomerBill = (CompanyDetails, data) => {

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
        doc.text("Cash Receipt", 105, 35, { align: "center" });
        // doc.text("Cash Payment", 105, 32, { align: "center" });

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
    };

    const PaymentSupplierBill = (CompanyDetails, data) => {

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
        doc.text("Cash Payment", 105, 35, { align: "center" });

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
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className='m-4'>
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Bill Re-Print</b></h6>
                    </b>
                </Divider>
                <div style={{ padding: '20px', border: '2px solid #ccc', borderRadius: '30px' }}>
                    <div className='row'>
                        <div className='col-md-4' style={{ padding: '10px' }}>
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>Module</Text>
                            <Select
                                style={{ width: '100%', }}
                                placeholder="Module"
                                showSearch
                                optionFilterProp="label"
                                value={InputFields.ModuleType}
                                onChange={ModuleChange}
                                onSearch={(value) => setInputFields({ ...InputFields, ModuleType: value })}
                                allowClear={true}
                            >
                                <Option value="Sales">Sales</Option>
                                <Option value="Purchase">Purchase</Option>
                                <Option value="Payments_Customer">Payments-Customer</Option>
                                <Option value="Payments_Supplier">Payments-Supplier</Option>
                            </Select>
                        </div>
                        <div className='col-md-4' style={{ padding: '10px' }}>
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>Bill No</Text>
                            <Select
                                style={{ width: '100%', }}
                                placeholder="Bill No"
                                showSearch
                                optionFilterProp="label"
                                value={InputFields.BillNo}
                                onChange={(value) => setInputFields({ ...InputFields, BillNo: value })}
                                onSearch={(value) => setInputFields({ ...InputFields, BillNo: value })}
                                allowClear={true}
                            >
                                {BillNumbers && BillNumbers.length > 0 ? (
                                    BillNumbers.map((row) => (
                                        <Option key={row.BillNo} value={row.BillNo} label={row.BillNo}>
                                            {row.BillNo}
                                        </Option>
                                    ))
                                ) : null}
                            </Select>
                        </div>
                        {/* <div className='col-md-4' style={{ padding: '10px' }}>
                            <br />
                            <Button
                                type="primary"
                                block
                                onClick={handleViewClick}
                                style={{
                                    fontWeight: 'bold',
                                    fontSize: '16px',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    backgroundColor: '#1976d2',
                                    borderColor: '#1976d2',
                                    transition: 'all 0.3s ease',
                                }}
                                onMouseEnter={(e) => e.target.style.backgroundColor = '#1976d2'}
                                onMouseLeave={(e) => e.target.style.backgroundColor = '#1976d2'}
                            >
                                <b>View</b>
                            </Button>
                        </div> */}
                        <div className='col-md-4' style={{ padding: '10px' }}>
                            <br />
                            <div className='row'>
                                {(UserType === "Admin" && InputFields.ModuleType === "Sales") ? (
                                    <>
                                        <div className='col-6'>
                                            <Button
                                                type="primary"
                                                block
                                                onClick={handleViewClick}
                                                style={{
                                                    fontWeight: 'bold',
                                                    fontSize: '16px',
                                                    borderRadius: '8px',
                                                    padding: '12px',
                                                    backgroundColor: '#1976d2',
                                                    borderColor: '#1976d2',
                                                    transition: 'all 0.3s ease',
                                                }}
                                                onMouseEnter={(e) => e.target.style.backgroundColor = '#1976d2'}
                                                onMouseLeave={(e) => e.target.style.backgroundColor = '#1976d2'}
                                            >
                                                <b>View</b>
                                            </Button>
                                        </div>
                                        <div className='col-6'>
                                            <Button
                                                type="primary"
                                                block
                                                onClick={() => {
                                                    if (InputFields.BillNo) {
                                                        navigate('/SalesEntryEdit',
                                                            { state: { BillNo: InputFields.BillNo } }
                                                        )
                                                    } else {
                                                        AlertMsg("info", "Select Bill No.!", 2);
                                                    }
                                                }}
                                                style={{
                                                    fontWeight: 'bold',
                                                    fontSize: '16px',
                                                    borderRadius: '8px',
                                                    padding: '12px',
                                                    backgroundColor: '#1976d2',
                                                    borderColor: '#1976d2',
                                                    transition: 'all 0.3s ease',
                                                }}
                                                onMouseEnter={(e) => e.target.style.backgroundColor = '#1976d2'}
                                                onMouseLeave={(e) => e.target.style.backgroundColor = '#1976d2'}
                                            >
                                                <b>Edit</b>
                                            </Button>
                                        </div>
                                    </>
                                ) : (
                                    <div className='col-12'>
                                        <Button
                                            type="primary"
                                            block
                                            onClick={handleViewClick}
                                            style={{
                                                fontWeight: 'bold',
                                                fontSize: '16px',
                                                borderRadius: '8px',
                                                padding: '12px',
                                                backgroundColor: '#1976d2',
                                                borderColor: '#1976d2',
                                                transition: 'all 0.3s ease',
                                            }}
                                            onMouseEnter={(e) => e.target.style.backgroundColor = '#1976d2'}
                                            onMouseLeave={(e) => e.target.style.backgroundColor = '#1976d2'}
                                        >
                                            <b>View</b>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </>
    );
}