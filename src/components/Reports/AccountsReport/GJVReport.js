import React, { useEffect, useState } from 'react';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

import axios from 'axios';
import { BASE_URL } from "../../../App.js";
import { Input, Button, message, DatePicker, Select, Divider, Typography, Spin } from 'antd';

const { Text } = Typography;
const { Option } = Select;

export default function GJVReport() {
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const [ReportFields, setReportFields] = useState({ JVType: null, JVName: null, JVNumber: null });
    const [ReportTableHead, setReportTableHead] = useState([]);
    const [ReportTableBody, setReportTableBody] = useState([]);

    const [JVNameList, setJVNameList] = useState([]);
    const [JVNumberList, setJVNumberList] = useState([]);

    const [ReportTableRightAlignColumns, setReportTableRightAlignColumns] = useState([]);
    const [CompanyDetails, setCompanyDetails] = useState([]);

    const AlertMsg = (type, msg, duration = 2) => {
        messageApi.open({ type, content: msg, duration });
    };

    const JVTypeChange = (value) => {
        setReportFields({ ...ReportFields, JVType: value, JVName: null, JVNumber: null });
        setJVNameList([]);

        if (value) {
            setSpinning(true);
            const datas = { type: "JVNameLoad", JVType: value };
            axios.post(BASE_URL + '/CommonApi', datas)
                .then(response => {
                    setJVNameList(response.data.message || []);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data");
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setReportFields({ ...ReportFields, JVType: null, JVName: null, JVNumber: null });
        }
    }

    const JVNameChange = (value) => {
        setReportFields({ ...ReportFields, JVName: value, JVNumber: null })
        setJVNumberList([]);

        if (value) {
            setSpinning(true);
            const datas = { type: "JVNumberLoad", JVType: value };
            axios.post(BASE_URL + '/CommonApi', datas)
                .then(response => {
                    setJVNumberList(response.data.message);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data");
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setReportFields({ ...ReportFields, JVName: value, JVNumber: null });
        }
    }

    const handleViewClick = () => {
        setSpinning(true);

        if (!ReportFields.JVType) {
            AlertMsg("info", "select JV Type.!");
            setSpinning(false);
            return;
        } else if (!ReportFields.JVName) {
            AlertMsg("info", "select JV Name.!");
            setSpinning(false);
            return;
        } else if (!ReportFields.JVNumber) {
            AlertMsg("info", "select JV Number.!");
            setSpinning(false);
            return;
        }

        const datas = {
            type: "GJVReportView",
            JVNumber: ReportFields.JVNumber,
            JVType: ReportFields.JVType,
        };

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setCompanyDetails(response.data.message.CompanyDetails[0]);
                setReportTableHead(response.data.message.table_head);
                setReportTableBody(response.data.message.table_body);
                setReportTableRightAlignColumns(response.data.message.Right_Align);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data");
            }).finally(() => {
                setSpinning(false);
            });
    };

    const exportToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(ReportTableBody);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "GJV_Report");
        XLSX.writeFile(wb, ReportFields.FromDate.format('DD_MM') + '_TO_' + ReportFields.ToDate.format('DD_MM') + "_GJV_Report.xlsx");
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const centerText = (text, y) => {
            const textWidth = doc.getTextWidth(text);
            const x = (pageWidth - textWidth) / 2;
            doc.text(text, x, y);
        };

        doc.setFont("helvetica", "normal");
        doc.setFontSize(16);
        centerText(CompanyDetails.Company_Name || '-', 10);

        doc.setFontSize(10);
        centerText(`${CompanyDetails.Address || '-'}`, 15);
        centerText(`GSTIN: ${CompanyDetails.GST_No || '-'}`, 20);

        doc.setFontSize(12);
        centerText("GENERAL JOURNAL VOUCHER REPORT", 30);

        const columnStyles = {};
        ReportTableRightAlignColumns.forEach((colIndex) => {
            columnStyles[colIndex] = { halign: 'right' };
        });

        doc.autoTable({
            head: [ReportTableHead],
            body: ReportTableBody.map(row => Object.values(row)),
            styles: { fontSize: 8, cellPadding: 1 },
            columnStyles,
            margin: { top: 35, left: 5, right: 5 },
        });

        doc.save(ReportFields.FromDate.format('DD_MM') + '_TO_' + ReportFields.ToDate.format('DD_MM') + "_GJV_Report.pdf");
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>

            <div className='m-4'>
                <Divider style={{ borderColor: '#1677ff' }}>
                    <h6><b>General Journal Voucher Report</b></h6>
                </Divider>

                <div style={{ padding: '20px', border: '2px solid #ccc', borderRadius: '30px' }}>
                    <div className='row'>
                        <div className='col-md-4 mt-2'>
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>JV Type</Text>
                            <Select
                                style={{ width: '100%', }}
                                placeholder="Select JV Type"
                                showSearch
                                optionFilterProp="label"
                                value={ReportFields.JVType}
                                onChange={JVTypeChange}
                                onSearch={(value) => setReportFields({ ...ReportFields, JVType: value })}
                                allowClear={true}
                            >
                                <Option value={'Common'}>Common JV</Option>
                                <Option value={'Sales'}>Sales JV</Option>
                                <Option value={'Purchase'}>Purchase JV</Option>
                            </Select>
                        </div>
                        <div className='col-md-4 mt-2'>
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>JV Name</Text>
                            <Select
                                style={{ width: '100%', }}
                                placeholder="Select JV Name"
                                showSearch
                                optionFilterProp="label"
                                value={ReportFields.JVName}
                                onChange={JVNameChange}
                                onSearch={(value) => setReportFields({ ...ReportFields, JVName: value })}
                                allowClear={true}
                            >
                                {JVNameList && JVNameList.length > 0 ? (
                                    JVNameList.map((row) => (
                                        <Option key={row.Value} value={row.Value} label={row.Label}>
                                            {row.Label}
                                        </Option>
                                    ))
                                ) : null}
                            </Select>
                        </div>
                        <div className='col-md-4 mt-2'>
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>JV Number</Text>
                            <Select
                                style={{ width: '100%', }}
                                placeholder="Select JV Number"
                                showSearch
                                optionFilterProp="label"
                                value={ReportFields.JVNumber}
                                onChange={(value) => setReportFields({ ...ReportFields, JVNumber: value })}
                                onSearch={(value) => setReportFields({ ...ReportFields, JVNumber: value })}
                                allowClear={true}
                            >
                                {JVNumberList && JVNumberList.length > 0 ? (
                                    JVNumberList.map((row) => (
                                        <Option key={row.Value} value={row.Value} label={row.Label}>
                                            {row.Label}
                                        </Option>
                                    ))
                                ) : null}
                            </Select>
                        </div>
                        <div className='col-md-12' style={{ padding: '10px' }}>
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
                            >
                                <b>View</b>
                            </Button>
                        </div>
                    </div>
                </div>

                <Divider style={{ borderColor: '#1677ff' }} />

                {ReportTableBody.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <div></div>
                        <div>
                            <Button
                                style={{ backgroundColor: 'green', color: 'white' }}
                                onClick={exportToExcel}
                                size="small"
                            >
                                Export to Excel
                            </Button>
                            &emsp;
                            <Button
                                style={{ backgroundColor: 'red', color: 'white' }}
                                onClick={exportToPDF}
                                size="small"
                            >
                                Download PDF
                            </Button>
                        </div>
                    </div>
                )}

                <TableContainer component={Paper}>
                    <Table size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                {ReportTableHead.map((head, idx) => (
                                    <TableCell key={idx} align={ReportTableRightAlignColumns.includes(idx) ? "right" : "center"}>
                                        <b style={{ color: 'white' }}>{head}</b>
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {ReportTableBody.length > 0 ? (
                                ReportTableBody.map((row, rowIndex) => (
                                    <TableRow key={rowIndex}>
                                        {Object.keys(row).map((key, cellIndex) => (
                                            <TableCell key={cellIndex} align={ReportTableRightAlignColumns.includes(cellIndex) ? "right" : "center"}>
                                                {row[key]}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={ReportTableHead.length}>
                                        <center><b className="text-danger">No Data Found!!</b></center>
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
