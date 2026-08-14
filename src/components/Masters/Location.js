import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Spin, Modal, Typography, Select } from 'antd';
import { EditOutlined, UserAddOutlined, DownloadOutlined, SearchOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress, TablePagination } from '@mui/material';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;

export default function Location() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [LocationData, setLocationData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(15);
    const [branches, setBranches] = useState([]);

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');

    useEffect(() => {
        LocationDataLoad();
        fetchBranches();
    }, []);

    const fetchBranches = () => {
        axios.get(BASE_URL +'/Location')
            .then(response => {
                setBranches(response.data);
            })
            .catch(error => {
                console.error("Error fetching branches:", error);
            });
    };

    const LocationDataLoad = () => {
        setSpinning(true);

        axios.get(BASE_URL +'/Location')
            .then(response => {
                setLocationData(response.data);
                setFilteredData(response.data);
            })
            .catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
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

    const showLocationDetails = (location) => {
        setSelectedLocation({
            ...location,
            branch_id: location.branch_id || location.branch?.id
        });
        setIsModalVisible(true);
    };

    const updateLocationData = () => {
        if (!selectedLocation.name) {
            AlertMsg("warning", "Location Name is required!", 2);
            return;
        }
        if (!selectedLocation.branch_id) {
            AlertMsg("warning", "Branch is required!", 2);
            return;
        }

        setSpinning(true);

        const data = {
            name: selectedLocation.name,
            branch_id: selectedLocation.branch_id,
        };

        axios.put(BASE_URL +'/Location' + selectedLocation.id, data)
            .then(response => {
                AlertMsg("success", "Location updated successfully!", 2);
                setIsModalVisible(false);
                LocationDataLoad();
            })
            .catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error updating location", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const handleInputChange = (e, field) => {
        const updatedLocation = { ...selectedLocation };
        updatedLocation[field] = e.target.value;
        setSelectedLocation(updatedLocation);
    };

    const handleSearchChange = (e) => {
        const keyword = e.target.value.toLowerCase();
        setSearchKeyword(keyword);
        const filtered = LocationData.filter(item =>
            item.name.toLowerCase().includes(keyword) || item.id.toString().includes(keyword)
        );
        setPage(0);
        setFilteredData(filtered);
    };

    const handlePageChange = (event, newPage) => {
        setPage(newPage);
    };

    const handleRowsPerPageChange = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const downloadExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(LocationData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Locations");
        XLSX.writeFile(workbook, "LocationData.xlsx");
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
                        <h6><b>Location</b></h6>
                    </b>
                </Divider>
                <div className='mb-2' style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Input
                        placeholder="Search by ID or Name"
                        prefix={<SearchOutlined />}
                        value={searchKeyword}
                        onChange={handleSearchChange}
                        style={{ width: '300px' }}
                        allowClear
                    />
                    <div>
                        <Button
                            type="primary"
                            shape="round"
                            icon={<DownloadOutlined />}
                            size="small"
                            onClick={downloadExcel}
                            style={{
                                marginRight: '10px',
                                backgroundColor: '#1677ff',
                                borderColor: '#1677ff',
                            }}
                        >
                            Download Excel
                        </Button>
                        <Button
                            type="primary"
                            shape="round"
                            icon={<PlusCircleOutlined />}
                            size="small"
                            onClick={() => navigate('/Branch_Create')}
                            style={{
                                marginRight: '10px',
                                backgroundColor: '#722ed1',
                                borderColor: '#722ed1',
                                boxShadow: '0 4px 8px rgba(114, 46, 209, 0.3)',
                            }}
                        >
                            Create Branch
                        </Button>
                        <Button
                            type="primary"
                            shape="round"
                            icon={<UserAddOutlined />}
                            size="small"
                            style={{
                                backgroundColor: 'green',
                                borderColor: 'green',
                                boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                            }}
                            onClick={() => navigate('/Add_Location')}
                        >
                            Add New Location
                        </Button>
                    </div>
                </div>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>Location ID</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Location Name</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Branch Name</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Action</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredData.length > 0 ? (
                                filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{row.id}</TableCell>
                                        <TableCell>{row.locationname}</TableCell>
                                        <TableCell>{row.branch?.name || 'N/A'}</TableCell>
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
                                                onClick={() => showLocationDetails(row)}
                                            >
                                                Edit Details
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
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 15, 20, 25]}
                        component="div"
                        count={filteredData.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handlePageChange}
                        onRowsPerPageChange={handleRowsPerPageChange}
                    />
                </TableContainer>
            </div>

            <Modal
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={null}
                width={800}
                title={
                    <center>
                        <b style={{ width: '100%', textAlign: 'center' }}>
                            Location Details
                        </b>
                    </center>
                }
            >
                {selectedLocation && (
                    <div className='row'>
                        <div className="col-md-12 mb-2">
                            <Text>Location ID:</Text>
                            <Input
                                label="Location ID"
                                value={selectedLocation.id}
                                style={{ width: '100%' }}
                                disabled={true}
                            />
                        </div>
                        <div className="col-md-12 mb-2">
                            <Text>Branch:</Text>
                            <Select
                                value={selectedLocation.branch_id}
                                onChange={(value) => setSelectedLocation({ ...selectedLocation, branch_id: value })}
                                style={{ width: '100%' }}
                                options={branches.map(b => ({ label: b.name, value: b.id }))}
                            />
                        </div>
                        <div className="col-md-12 mb-2">
                            <Text>Location Name:</Text>
                            <Input
                                label="Location Name"
                                value={selectedLocation.name}
                                onChange={(e) => handleInputChange(e, 'name')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-12 mb-2">
                            <center>
                                <Button
                                    type="primary"
                                    onClick={updateLocationData}
                                    style={{ backgroundColor: '#4CAF50', borderColor: '#4CAF50' }}
                                >
                                    Update Location
                                </Button>
                            </center>
                        </div>
                    </div>
                )}
            </Modal>
        </>
    );
}
