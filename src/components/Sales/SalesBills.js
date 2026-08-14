import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Spin, Modal, Typography, Avatar } from 'antd';
import { EditOutlined, UserAddOutlined, FilePdfOutlined, CloseCircleOutlined } from '@ant-design/icons';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress } from '@mui/material';
import axios from 'axios';
import { BASE_URL } from "../../App.js";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"
import Swal from 'sweetalert2';

const { Text } = Typography;
const { TextArea } = Input;

export default function Quotations() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [TempBillData, setTempBillData] = useState([]);

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');

    useEffect(() => {
        TempBillsLoad();
    }, []);

    const TempBillsLoad = () => {
        setSpinning(true);

        const datas = { type: "TempSalesBillsLoad" }

        axios.post(BASE_URL + '/SalesEntryApi', datas)
            .then(response => {
                setTempBillData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const EstimateDelete = (BillNo) => {

        Swal.fire({
            title: "Are you sure?",
            text: "You cannot undo this.!",
            icon: "info",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, Delete it!"
        }).then((result) => {
            if (result.isConfirmed) {

                setSpinning(true);

                const datas = { type: "TempBillDelete", UserID: UserID, BillNo: BillNo }

                axios.post(BASE_URL + '/SalesEntryApi', datas)
                    .then(response => {
                        TempBillsLoad();
                        Swal.fire({
                            // title: "Deleted.!",
                            text: response.data.message,
                            icon: "success"
                        });
                    }).catch(error => {
                        AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                    }).finally(() => {
                        setSpinning(false);
                    });
            }
        });

    }

    const BillRePrintWithRate = (TSno) => {
        setSpinning(true);

        const data = { type: "LoadTempSalesDetails", TBillNo: TSno }

        axios.post(BASE_URL + '/SalesEntryApi', data)
            .then(response => {

                const CompanyDetails = response.data.message.CompanyDetails[0];
                const BankDetails = response.data.message.BankDetails;
                const Header = response.data.message.Header[0];
                const Trailer = response.data.message.Trailer;
                const gstData = response.data.message.gstData;
                const BillType = response.data.message.BillType;
                const dataArray = Array.isArray(Trailer) ? Trailer : [Trailer];

                if (BillType === "CASH_BILL" || BillType === "QUOTATION_Cash") {
                    CashBill(TSno, CompanyDetails, Header, dataArray, gstData, BankDetails);
                } else if (BillType === "INVOICE_BILL" || BillType === "QUOTATION_Invoice") {
                    InvoiceBill(TSno, CompanyDetails, Header, dataArray, gstData, BankDetails);
                }

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                console.log(error);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const BillRePrintWithOutRate = (TSno) => {
        setSpinning(true);

        const data = { type: "LoadTempSalesDetails", TBillNo: TSno }

        axios.post(BASE_URL + '/SalesEntryApi', data)
            .then(response => {

                const CompanyDetails = response.data.message.CompanyDetails[0];
                const BankDetails = response.data.message.BankDetails;
                const Header = response.data.message.Header[0];
                const Trailer = response.data.message.Trailer;
                const gstData = response.data.message.gstData;
                const BillType = response.data.message.BillType;
                const dataArray = Array.isArray(Trailer) ? Trailer : [Trailer];

                if (BillType === "CASH_BILL" || BillType === "QUOTATION_Cash") {
                    QuotationCashBill(TSno, CompanyDetails, Header, dataArray, gstData, BankDetails);
                } else if (BillType === "INVOICE_BILL" || BillType === "QUOTATION_Invoice") {
                    QuotationInvoiceBill(TSno, CompanyDetails, Header, dataArray, gstData, BankDetails);
                }
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                console.log(error);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const CashBill = (TSno, CompanyDetails, Header, dataArray, gstData, BankDetails) => {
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
        //doc.text(`${Header.SalesNo}`, 167, 20, { align: "left" });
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
        //doc.text(TSno, 15, y);
        y += 15;
        doc.setFont("helvetica", "normal");
        doc.text("Authorised Signatory", 210 - 60, y);
        y += 10;
        doc.text("Thank You Visit Again", 210 / 2, y, { align: "center" });

        // doc.save("document.pdf");
        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");

    };

    const InvoiceBill = (TSno, CompanyDetails, Header, dataArray, gstData, BankDetails) => {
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
        doc.text(`${formattedDate}`, 167, 26, { align: "left" });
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
        // doc.text(`GSTIN: ${Header.GSTNo}`, 108, 60);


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
        doc.text(CompanyDetails.Company_Name || '-', 145, 269);

        doc.text("AUTHORIZED SIGNATORY", 170, 283, { align: "center" });

        doc.setFontSize(8);
        doc.text("This is Computer Generated Invoice", 105, 289, { align: "center" });

        // doc.save("invoice.pdf");
        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const QuotationCashBill = (BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails) => {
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
        doc.text(`Date: ${formattedDate}`, 160, 35);
        // doc.text(`Date: ${Header.SalesDate}`, 160, 35);
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 40, 200, 40);

        // Draw Table Headers
        doc.setLineWidth(0.5).line(10, 40, 200, 40);
        doc.setFont("helvetica", "bold").text("SNO.", 12, 45);
        doc.text("HSN/SAC", 25, 45);
        doc.text("DESCRIPTION", 50, 45);
        doc.text("QTY", 152, 45);
        doc.text("UOM", 192, 45);
        doc.line(10, 48, 200, 48);

        // Invoice Items
        let y = 52;
        let subtotal = 0;

        dataArray.forEach((item, index) => {
            doc.setFont("helvetica", "normal");
            doc.text(`${index + 1}`, 12, y);
            doc.text(`${item.HSN || '-'}`, 25, y);
            doc.text(`${item.itemName || '-'}`, 50, y);
            doc.text(`${item.Qunatity || 0}`, 152, y);
            doc.text(`${item.UOM || '-'}`, 192, y);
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

        // Grand Total display
        doc.setFont("helvetica", "bold").text("Grand Total", 150, Ry);
        doc.setFont("helvetica", "normal").text(Final_Total, 200 - doc.getTextWidth(Final_Total), Ry);


        doc.setFont("helvetica", "normal");
        // Amount in Words
        const amountInWords = numberToWords(`${Final_Total}`);

        doc.setFont("helvetica", "bold").text("Amount in Words:", 12, y);
        doc.setFont("helvetica", "normal").text(amountInWords, 40, y);

        y += 10;
        doc.text("Billed By / Packed By", 15, y);
        doc.setFont("helvetica", "normal");
        // doc.text("For", 210 / 2, y, { align: "center" });
        doc.setFont("helvetica", "bold");
        doc.text("For", 210 - 65, y);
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

    const QuotationInvoiceBill = (TSno, CompanyDetails, Header, dataArray, gstData, BankDetails) => {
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
        doc.text(`${formattedDate}`, 167, 26, { align: "left" });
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
                `${('-' || 0)}`,
                `${('-' || 0)}`,
                `${('-' || 0)}`,
                `${('-' || 0)}`,
                `${('-' || 0)}`,
                // `${(item.Price || 0).toFixed(2)}`,
                // `${((item.Price || 0) * (item.Qunatity || 0)).toFixed(2)}`,
                // `${item.IGST_percentage !== undefined ? item.IGST_percentage + '%' : '-'}`,
                // `${(item.IGST_value || 0).toFixed(2)}`,
                // `${(item.TOTAL || 0).toFixed(2)}`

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
            // subtotal += parseFloat(row[9]) || 0;
        });

        subtotal = 0;
        dataArray.forEach(item => {
            subtotal += parseFloat(item.TOTAL) || 0;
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

        doc.setFontSize(7);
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
        doc.text(`-`, 203, 215, { align: "right" });
        doc.text(`-`, 203, 220, { align: "right" });
        doc.text(`-`, 203, 225, { align: "right" });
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
                        <h6><b>Quotations / Estimates</b></h6>
                    </b>
                </Divider>
                <div className='mb-2' style={{ float: 'right' }}>
                    <Button
                        type="primary"
                        shape="round"
                        icon={<ReceiptLongIcon />}
                        size="small"
                        style={{
                            backgroundColor: 'green',
                            borderColor: 'green',
                            boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                        }}
                        onClick={() => navigate('/SalesEntry')}
                    >
                        Create New Sales Bill
                    </Button>
                </div>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Bill No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Sales Date</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Customer Name</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Mobile No</b></TableCell>
                                <TableCell align='center'><b style={{ color: 'white' }}>Print<br /><span style={{ fontSize: '10px' }}>(With Rate)</span></b></TableCell>
                                <TableCell align='center'><b style={{ color: 'white' }}>Print<br /><span style={{ fontSize: '10px' }}>(Without Rate)</span></b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Action</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {TempBillData && TempBillData.length > 0 ? (
                                TempBillData.map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>{row.SalesNo}</TableCell>
                                        <TableCell>{row.SalesDate}</TableCell>
                                        <TableCell>{row.Name}</TableCell>
                                        <TableCell>{row.MobileNo}</TableCell>
                                        <TableCell align='center'>
                                            <Avatar
                                                size="small"
                                                icon={<FilePdfOutlined />}
                                                style={{
                                                    color: '#fff',
                                                    backgroundColor: '#fe05a7',
                                                    boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                                                }}
                                                onClick={() => BillRePrintWithRate(row.SalesNo)}
                                            />
                                        </TableCell>
                                        <TableCell align='center'>
                                            <Avatar
                                                size="small"
                                                icon={<FilePdfOutlined />}
                                                style={{
                                                    color: '#fff',
                                                    backgroundColor: '#fe0505',
                                                    boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                                                }}
                                                onClick={() => BillRePrintWithOutRate(row.SalesNo)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                shape="round"
                                                icon={<EditOutlined />}
                                                size="small"
                                                style={{
                                                    color: '#fff',
                                                    backgroundColor: '#1976d2',
                                                    borderColor: '#040404',
                                                    boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                                                }}
                                                onClick={() => navigate('/SalesEntry',
                                                    { state: { TSalesNumber: row.SalesNo } }
                                                )}
                                            >
                                                Edit This Bill
                                            </Button>
                                            &nbsp;
                                            <Button
                                                shape="round"
                                                icon={<CloseCircleOutlined />}
                                                size="small"
                                                style={{
                                                    color: '#fff',
                                                    backgroundColor: '#ff0000',
                                                    borderColor: '#040404',
                                                    boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                                                }}
                                                onClick={() => { EstimateDelete(row.SalesNo) }}
                                            >
                                                Delete This Estimate
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={7}>
                                        <center>
                                            <b className='text-danger'>No Data Found.!</b>
                                        </center>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </div>
        </>
    );
}
