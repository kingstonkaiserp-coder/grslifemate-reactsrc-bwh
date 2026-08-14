import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';

import * as XLSX from 'xlsx';
import BackupIcon from '@mui/icons-material/Backup';
import axios from 'axios';
import { BASE_URL } from "../../App.js";

import { Paper, CircularProgress, Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from '@mui/material';
import { Input, Button, message, Select, Divider, Modal, Typography as TG } from 'antd';

const { Text } = TG;
const { TextArea } = Input;
const { Option } = Select;

export default function MenuAppBar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [ModelLoader, setModelLoader] = useState(false);;
    const [ROLDetails, setROLDetails] = useState([]);


    useEffect(() => {
        const handleKeyPress = (event) => {
            if (event.key === "F8") {
                setIsModalOpen(true);
            }
        };
        window.addEventListener("keydown", handleKeyPress);
        return () => {
            window.removeEventListener("keydown", handleKeyPress);
        };
    }, []);

    useEffect(() => {
        if (isModalOpen) {
            ItemListLoad();
        }
    }, [isModalOpen]);


    if (location.pathname === '/' || location.pathname === '/login') {
        return null;
    }

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const ItemListLoad = () => {
        setModelLoader(true);

        const datas = { type: "ChartDataLoad" }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setROLDetails(response.data.message.ROL_DETAILS);
                const storedReOrderList = parseInt(localStorage.getItem('ReOrderList')) || 0;
                const currentReOrderCount = response.data.message.ROL_DETAILS?.length || 0;
                if (currentReOrderCount > storedReOrderList) {
                    AlertMsg("info", "Item ROL Reached.!", 4);
                    localStorage.setItem('ReOrderList', currentReOrderCount);
                }
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setModelLoader(false);
            });
    };

    const ExportToExcel = (ROLDetails) => {
        let exportData = [];

        exportData.push(["S.No", "HSN", "Item Name", "Re Order Level", "Current Stock", "Re Order Quantity",]);

        ROLDetails.forEach((row, index) => {
            exportData.push([index + 1, row.HSN, row.ItemName, row.ROL, row.Stock, row.ROQ]);
        });

        const currentDate = new Date().toISOString().split('T')[0];
        const fileName = `ReOrderItemList_${currentDate}.xlsx`;
        const worksheet = XLSX.utils.aoa_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Item Wise Report");
        XLSX.writeFile(workbook, fileName);
    };


    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={ModelLoader} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <Modal
                title={<center><b>Re Order List</b></center>}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={[
                    <>
                        <Divider />
                        <center>
                            <Button key="close" type="primary" onClick={() => setIsModalOpen(false)}>Close</Button>
                        </center>
                    </>
                ]}
                width={950}
            >
                {ROLDetails && ROLDetails.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div></div>
                        <div>
                            <Chip size="small" icon={<BackupIcon />} label="Export To Excel" color="success" onClick={() => ExportToExcel(ROLDetails)} />
                        </div>
                    </div>
                )}
                <TableContainer component={Paper} sx={{ boxShadow: 1, borderRadius: 2 }}>
                    <Table sx={{ minWidth: 650, tableLayout: 'auto' }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                            <TableRow>
                                <TableCell align="center"><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell align="left"><b style={{ color: 'white' }}>HSN</b></TableCell>
                                <TableCell align="left"><b style={{ color: 'white' }}>Item Name</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Re Order Level</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Current Stock</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Re Order Quantity</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {ROLDetails.length > 0 ? (
                                ROLDetails.map((row, index) => (
                                    <TableRow
                                        key={index}
                                        sx={{ "&:hover": { backgroundColor: "#f1f1f1" }, }}
                                    >
                                        <TableCell align="center" sx={{ fontSize: '0.875rem' }}>
                                            {index + 1}
                                        </TableCell>
                                        <TableCell align="left" sx={{ fontSize: '0.875rem' }}>
                                            {row.HSN}
                                        </TableCell>
                                        <TableCell align="left" sx={{ fontSize: '0.875rem' }}>
                                            {row.ItemName}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontSize: '0.875rem' }}>
                                            {row.ROL}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontSize: '0.875rem' }}>
                                            {row.Stock === 0.00 || row.Stock === "0.00" ?
                                                <b className="text-danger">{row.Stock}</b> : <b>{row.Stock}</b>
                                            }
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontSize: '0.875rem' }}>
                                            {row.ROQ}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <>
                                    <TableRow>
                                        <TableCell colSpan={20}>
                                            <center>
                                                <Text type="danger">
                                                    <b>No Data Found.!</b>
                                                </Text>
                                            </center>
                                        </TableCell>
                                    </TableRow>
                                </>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Modal>
        </>
    );
}
