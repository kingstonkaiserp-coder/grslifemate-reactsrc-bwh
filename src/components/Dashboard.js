import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Stack } from '@mui/material';
import { Backdrop, Paper, CircularProgress, Tabs, Tab, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, FormControlLabel } from '@mui/material';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import { Divider, message, Typography, Badge, Checkbox, Select } from 'antd';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { BASE_URL } from '../App';
import Chart from './Chart';
import Counters from './Counters';
import {
    Assessment as ReportIcon,
    FormatListBulleted as NonSerialNoIcon,
    FormatListNumbered as SerialNoWiseIcon,
    FactCheck as BatchWiseIcon,
    AddCircle as AddCircleIcon,
    RemoveCircle as RemoveCircleIcon,
    ShoppingCart as ShoppingCartIcon,
    AssignmentTurnedIn as AssignmentTurnedInIcon,
    PointOfSale as PointOfSaleIcon,
    PersonAddAlt as PersonAddAltIcon,
    LocationOn as LocationOnIcon,
    FactCheck as FactCheckIcon,
    PeopleAlt as PeopleAltIcon,
    ShoppingCartCheckout as ShoppingCartCheckoutIcon,
    Replay as ReplayIcon,
    Warehouse as WarehouseIcon,
    SwapHoriz as SwapHorizIcon,
    NextPlan as NextPlanIcon,
    OfflinePin as OfflinePinIcon,
    AddTask as AddTaskIcon,
    PriceChange as PriceChangeIcon,
    Payments as PaymentsIcon,
    FaceRetouchingNatural as FaceRetouchingNaturalIcon,
    ReceiptLong as ReceiptLongIcon,
    AccountBalanceWallet as AccountBalanceWalletIcon,
    AssuredWorkload as AssuredWorkloadIcon,
    DisplaySettings as DisplaySettingsIcon,
    VerticalSplit as VerticalSplitIcon,
    AssignmentReturn as AssignmentReturnIcon,
    Widgets as WidgetsIcon,
    Receipt as ReceiptIcon,
    Inventory as InventoryIcon,
    Ballot as BallotIcon,
    ListAlt as ListAltIcon,
    Money as MoneyIcon,
    Newspaper as NewspaperIcon,
    AdminPanelSettings as AdminPanelSettingsIcon,
    HomeRepairService as HomeRepairServiceIcon,
    AccountBalance as AccountBalanceIcon,
    Schema as SchemaIcon,
    Straighten as StraightenIcon,
    ToggleOn as ToggleOnIcon,
    Storefront as StorefrontIcon
} from '@mui/icons-material';

import * as XLSX from 'xlsx';
import BackupIcon from '@mui/icons-material/Backup';
import { useConfig } from "./Includes/ConfigProvider";
import GodownPassCreate from "./Sales/GodownPassCreate";

import Dashboard from "./Dashboard/index";

import DashboardIcon from '@mui/icons-material/Dashboard';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import BarChartIcon from '@mui/icons-material/BarChart';
import MenuIcon from '@mui/icons-material/Menu';
import KeyboardIcon from '@mui/icons-material/Keyboard';

const Item = styled(Paper)(({ theme }) => ({
    backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)',
    color: 'white',
    ...theme.typography.body2,
    padding: theme.spacing(3),
    textAlign: 'center',
    flexGrow: 1,
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
    transition: 'transform 0.3s, box-shadow 0.3s, background 0.3s',
    cursor: 'pointer',

    '&:hover': {
        transform: 'translateY(-6px)',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.4)',
        backgroundImage: 'linear-gradient(90deg, #3bd1d3, #7b81ec)',
    },
}));

const { Text } = Typography;

export default function DenseTable() {
    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = React.useState(false);

    const [SelectedModule, setSelectedModule] = useState(null);
    const [StockModule, setStockModule] = useState(null);
    const [value, setValue] = React.useState(null);
    const [SalesCount, setSalesCount] = useState(0);
    const [PurchaseCount, setPurchaseCount] = useState(0);
    const [SalesReturnCount, setSalesReturnCount] = useState(0);
    const [PurchaseReturnCount, setPurchaseReturnCount] = useState(0);
    const [ROLDetails, setROLDetails] = useState([]);

    const [isModalGPassOpen, setIsModalGPassOpen] = useState(false);
    const [selectedItems, setSelectedItems] = useState([]);
    const [SelectedSupplier, setSelectedSupplier] = useState("All");

    const ReOrderList = localStorage.getItem('ReOrderList');
    const UserType = localStorage.getItem('UserType');
    const Sales_layout = localStorage.getItem('Sales_layout');

    const config = useConfig();

    const { MainMenuShowing } = config;


    useEffect(() => {
        if (UserType === "Admin" || UserType === "AdmiN") {
            // setValue('0')
            setValue('1')
        } else {
            setValue('1')
        }
    }, []);

    useEffect(() => {
        if (value === '2') {
            ChartDataLoad();
        } else if (value === '3') {
            ChartDataLoad();
        }
    }, [value]);

    useEffect(() => {
        if (SelectedSupplier === '') {
            setSelectedItems([]);
        } else {
            const filteredItems = ROLDetails.filter(row => row.MappedSupplierID === SelectedSupplier);
            setSelectedItems(filteredItems);
        }
    }, [SelectedSupplier, ROLDetails]);

    const ChartDataLoad = () => {
        setSpinning(true);

        const datas = { type: "ChartDataLoad" }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setSalesCount(response.data.message.SalesCount);
                setPurchaseCount(response.data.message.PurchaseCount);
                setSalesReturnCount(response.data.message.SalesReturnCount);
                setPurchaseReturnCount(response.data.message.PurchaseReturnCount);

                setROLDetails(response.data.message.ROL_DETAILS);

                if (UserType === "Admin" || UserType === "Purchase" || UserType === "Sales") {
                    const currentReOrderCount = response.data.message.ROL_DETAILS?.length || 0;
                    if (currentReOrderCount !== 0) {
                        AlertMsg("info", "Item ROL Reached.!", 4);
                    }
                    localStorage.setItem('ReOrderList', currentReOrderCount);
                }

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const ClickNonSerialNo = () => {
        navigate('/NonSerialNo', {
            state: {
                StockModuleType: StockModule,
            }
        });
    };

    const ClickBatchWise = () => {
        navigate('/BatchWise', {
            state: {
                StockModuleType: StockModule,
            }
        });
    };

    const ClickSerialNumberWise = () => {
        navigate('/SerialNoWise', {
            state: {
                StockModuleType: StockModule,
            }
        });
    };

    const ExportToExcel = (ROLDetails) => {
        let exportData = [];

        exportData.push(["S.No", "HSN", "Item Code", "Item Name", "Re Order Level", "Current Stock", "Re Order Quantity",]);

        ROLDetails.forEach((row, index) => {
            exportData.push([index + 1, row.HSN, row.ItemCode, row.ItemName, row.ROL, row.Stock, row.ROQ]);
        });

        const currentDate = new Date().toISOString().split('T')[0];
        const fileName = `ReOrderItemList_${currentDate}.xlsx`;
        const worksheet = XLSX.utils.aoa_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Item Wise Report");
        XLSX.writeFile(workbook, fileName);
    };

    const handleItemCheck = (item) => {
        const isChecked = selectedItems.some(i => i.ItemName === item.ItemName); // or use a unique ID
        if (isChecked) {
            setSelectedItems(prev => prev.filter(i => i.ItemName !== item.ItemName));
        } else {
            setSelectedItems(prev => [...prev, item]);
        }
    };

    // const renderLayout = () => {
    //     switch (Sales_layout) {
    //         case '1':
    //             return <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/SalesEntry1')}><AssignmentTurnedInIcon />&nbsp;<b>Sales Entry</b></Item>;
    //         case '2':
    //             return <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/SalesEntry2')}><AssignmentTurnedInIcon />&nbsp;<b>Sales Entry</b></Item>;
    //         case '3':
    //             return <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/SalesEntry3')}><AssignmentTurnedInIcon />&nbsp;<b>Sales Entry</b></Item>;
    //         default:
    //             return <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/SalesEntry3')}><AssignmentTurnedInIcon />&nbsp;<b>Sales Entry</b></Item>;
    //     }
    // };


    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <TabContext value={value}>
                <Box>
                    {/* <TabList onChange={handleChange} aria-label="lab API tabs example">
                        <Tab label={<b>DashBoard</b>} value="0" />
                        <Tab label={<b>Menu</b>} value="1" />
                        <Tab label={<b>Chart</b>} value="2" />
                        <Tab label={<b>Re Orders</b>} value="3" />
                        <Tab label={<b>Shortcut Keys</b>} value="4" />
                    </TabList> */}

                    <TabList
                        onChange={handleChange}
                        textColor="none"
                        indicatorColor="none"
                        sx={{
                            display: 'flex',
                            gap: 1,
                            px: 1,
                            py: 0.5,
                            borderRadius: '12px',
                            backgroundColor: '#f5f5f5',
                        }}
                    >
                        {(
                            (UserType === "Admin" || UserType === "AdmiN")
                                ? [
                                    { icon: <DashboardIcon />, label: 'DashBoard', value: '0' },
                                    { icon: <MenuIcon />, label: 'Menu', value: '1' },
                                    { icon: <BarChartIcon />, label: 'Chart', value: '2' },
                                    { icon: <Badge size="small" count={ReOrderList}><ReplayIcon /></Badge>, label: 'Re Orders', value: '3' },
                                    { icon: <KeyboardIcon />, label: 'Shortcut Keys', value: '4' },
                                ]
                                : [
                                    { icon: <MenuIcon />, label: 'Menu', value: '1' },
                                    { icon: <BarChartIcon />, label: 'Chart', value: '2' },
                                    { icon: <Badge size="small" count={ReOrderList}><ReplayIcon /></Badge>, label: 'Re Orders', value: '3' },
                                    { icon: <KeyboardIcon />, label: 'Shortcut Keys', value: '4' },
                                ]
                        ).map(({ icon, label, value }) => (
                            <Tab
                                key={value}
                                icon={icon}
                                iconPosition="start"
                                value={value}
                                label={<b>{label}</b>}
                                sx={{
                                    minHeight: 36,
                                    px: 2,
                                    fontSize: 14,
                                    textTransform: 'none',
                                    borderRadius: 2,
                                    fontWeight: 500,
                                    transition: 'all 0.3s ease',
                                    color: 'text.primary',
                                    '&:hover': {
                                        transform: 'scale(1.05)',
                                    },
                                    '&.Mui-selected': {
                                        backgroundImage: 'linear-gradient(90deg, #3bd1d3, #7b81ec)',
                                        color: 'white',
                                        boxShadow: '0 3px 6px rgba(0,0,0,0.1)',
                                        '& svg': {
                                            color: 'white',
                                        },
                                    },
                                    '& svg': {
                                        fontSize: 18,
                                        color: 'inherit',
                                    },
                                }}
                            />
                        ))}
                    </TabList>
                </Box>
                {(UserType === "Admin" || UserType === "AdmiN") && (
                    <TabPanel value="0">
                        <Dashboard />
                    </TabPanel>
                )}

                <TabPanel value="1">

                    <center>
                        <Counters />
                    </center>

                    <div className='mt-2'>
                        {UserType === "AdmiN" && (
                            <>
                                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Admin Access</b></Divider>
                                <Stack
                                    spacing={{ xs: 1, sm: 2 }}
                                    direction="row"
                                    useFlexGap
                                    sx={{ flexWrap: 'wrap' }}
                                >
                                    <>
                                        <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/aasmkaa')}>
                                            <AdminPanelSettingsIcon />&nbsp;<b>Admin Access</b>
                                        </Item>
                                    </>
                                </Stack>
                            </>
                        )}

                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Main Menu</b></Divider>

                        <Stack
                            spacing={{ xs: 1, sm: 2 }}
                            direction="row"
                            useFlexGap
                            sx={{ flexWrap: 'wrap' }}
                        >
                            {MainMenuShowing.Purchase === 1 && (
                                <>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setSelectedModule('Purchase')}>
                                        <ShoppingCartIcon />&nbsp;<b>Purchase</b>
                                    </Item>
                                </>
                            )}
                            {MainMenuShowing.Sales === 1 && (
                                <>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setSelectedModule('Sale')}>
                                        <PointOfSaleIcon />&nbsp;<b>Sale</b>
                                    </Item>
                                </>
                            )}
                            {MainMenuShowing.Inventory === 1 && (
                                <>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setSelectedModule('Stock')}>
                                        <WarehouseIcon />&nbsp;<b>Inventory</b>
                                    </Item>
                                </>
                            )}
                            {/* {MainMenuShowing.Service === 1 && (
                                <>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setSelectedModule('Service')}>
                                        <HomeRepairServiceIcon />&nbsp;<b>Service</b>
                                    </Item>
                                </>
                            )} */}
                            {MainMenuShowing.Payments === 1 && (
                                <>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setSelectedModule('Payments')}>
                                        <PaymentsIcon />&nbsp;<b>Payments</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setSelectedModule('AccountsAndFinance')}>
                                        <MoneyIcon />&nbsp;<b>Accounts and Finance</b>
                                    </Item>
                                </>
                            )}
                            {MainMenuShowing.Masters === 1 && (
                                <>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setSelectedModule('Masters')}>
                                        <DisplaySettingsIcon />&nbsp;<b>Masters</b>
                                    </Item>
                                </>
                            )}
                        </Stack>

                        {SelectedModule === 'Purchase' && (
                            <>
                                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Purchase Menu</b></Divider>
                                <Stack
                                    spacing={{ xs: 1, sm: 2 }}
                                    direction="row"
                                    useFlexGap
                                    sx={{ flexWrap: 'wrap' }}
                                >
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/PurchaseOrder')}>
                                        <ShoppingCartCheckoutIcon />&nbsp;<b>Purchase Order</b>
                                    </Item>

                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/PurchaseEntry')}>
                                        <AssignmentTurnedInIcon />&nbsp;<b>Purchase Entry</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/PurchaseReturn')}>
                                        <ReplayIcon />&nbsp;<b>Purchase Return</b>
                                    </Item>
                                </Stack>
                            </>
                        )}

                        {SelectedModule === 'Sale' && (
                            <>
                                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Sales Menu</b></Divider>
                                <Stack
                                    spacing={{ xs: 1, sm: 2 }}
                                    direction="row"
                                    useFlexGap
                                    sx={{ flexWrap: 'wrap' }}
                                >
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/SalesBills')}>
                                        <ReceiptLongIcon />&nbsp;<b>Quotations</b>
                                    </Item>
                                    {/* {renderLayout()} */}
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/SalesEntry')}>
                                        <AssignmentTurnedInIcon />&nbsp;<b>Sales Entry</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/SalesReturn')}>
                                        <ReplayIcon />&nbsp;<b>Sales Return</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/OpenSalesReturn')}>
                                        <AssignmentReturnIcon />&nbsp;<b>Open Sales Return</b>
                                    </Item>
                                    {/* <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/GodownPassCreate')}> */}
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setIsModalGPassOpen(true)}>
                                        <NewspaperIcon />&nbsp;<b>Godown Pass Create</b>
                                    </Item>
                                </Stack>
                            </>
                        )}

                        {SelectedModule === 'Stock' && (
                            <>
                                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Stock Menu</b></Divider>
                                <Stack
                                    spacing={{ xs: 1, sm: 2 }}
                                    direction="row"
                                    useFlexGap
                                    sx={{ flexWrap: 'wrap' }}
                                >
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setStockModule('Transfer')}>
                                        <SwapHorizIcon />&nbsp;<b>Stock Transfer</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setStockModule('Plus')}>
                                        <AddCircleIcon />&nbsp;<b>Stock Plus</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => setStockModule('Minus')}>
                                        <RemoveCircleIcon />&nbsp;<b>Stock Minus</b>
                                    </Item>
                                </Stack>
                                {StockModule === 'Transfer' && (
                                    <>
                                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Stock Transfer</b></Divider>
                                        <Stack
                                            spacing={{ xs: 1, sm: 2 }}
                                            direction="row"
                                            useFlexGap
                                            sx={{ flexWrap: 'wrap' }}
                                        >
                                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/TransferRequest')}>
                                                <NextPlanIcon />&nbsp;<b>Transfer Request</b>
                                            </Item>
                                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/TransferApprove')}>
                                                <OfflinePinIcon />&nbsp;<b>Transfer Approve</b>
                                            </Item>
                                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/SelfTransfer')}>
                                                <AddTaskIcon />&nbsp;<b>Self Transfer</b>
                                            </Item>
                                        </Stack>
                                    </>
                                )}
                                {StockModule === 'Plus' && (
                                    <>
                                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Stock Plus Adjustment Menu</b></Divider>
                                        <Stack
                                            spacing={{ xs: 1, sm: 2 }}
                                            direction="row"
                                            useFlexGap
                                            sx={{ flexWrap: 'wrap' }}
                                        >
                                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={ClickNonSerialNo}>
                                                <NonSerialNoIcon />&nbsp;<b>Non Serial Numbers</b>
                                            </Item>
                                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={ClickBatchWise}>
                                                <BatchWiseIcon />&nbsp;<b>Batch Wise</b>
                                            </Item>
                                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={ClickSerialNumberWise}>
                                                <SerialNoWiseIcon />&nbsp;<b>Serial Number Wise</b>
                                            </Item>
                                        </Stack>
                                    </>
                                )}
                                {StockModule === 'Minus' && (
                                    <>
                                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Stock Minus Adjustment Menu</b></Divider>
                                        <Stack
                                            spacing={{ xs: 1, sm: 2 }}
                                            direction="row"
                                            useFlexGap
                                            sx={{ flexWrap: 'wrap' }}
                                        >
                                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={ClickNonSerialNo}>
                                                <NonSerialNoIcon />&nbsp;<b>Non Serial Numbers</b>
                                            </Item>
                                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={ClickBatchWise}>
                                                <BatchWiseIcon />&nbsp;<b>Batch Wise</b>
                                            </Item>
                                            <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={ClickSerialNumberWise}>
                                                <SerialNoWiseIcon />&nbsp;<b>Serial Number Wise</b>
                                            </Item>
                                        </Stack>
                                    </>
                                )}
                            </>
                        )}

                        {/* {SelectedModule === 'Sale' && (
                            <>
                                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Service Menu</b></Divider>
                            </>
                        )} */}

                        {SelectedModule === 'Payments' && (
                            <>
                                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Payments Menu</b></Divider>
                                <Stack
                                    spacing={{ xs: 1, sm: 2 }}
                                    direction="row"
                                    useFlexGap
                                    sx={{ flexWrap: 'wrap' }}
                                >
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/PaymentReceipts')}>
                                        <AccountBalanceWalletIcon />&nbsp;<b>Payments & Receipts</b>
                                    </Item>
                                    {MainMenuShowing.Purchase === 1 && (
                                        <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/SupplierSettlement')}>
                                            <PeopleAltIcon />&nbsp;<b>Supplier Settlement</b>
                                        </Item>
                                    )}
                                    {MainMenuShowing.Sales === 1 && (
                                        <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/CustomerCollection')}>
                                            <FaceRetouchingNaturalIcon />&nbsp;<b>Customer Collections</b>
                                        </Item>
                                    )}
                                    {MainMenuShowing.Sales === 1 && (
                                        <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/CashHandover')}>
                                            <AccountBalanceIcon />&nbsp;<b>Cash Hand Over</b>
                                        </Item>
                                    )}
                                </Stack>
                            </>
                        )}

                        {SelectedModule === 'AccountsAndFinance' && (
                            <>
                                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Accounts And Finance Menu</b></Divider>
                                <Stack
                                    spacing={{ xs: 1, sm: 2 }}
                                    direction="row"
                                    useFlexGap
                                    sx={{ flexWrap: 'wrap' }}
                                >
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/GJV')}>
                                        <ReceiptIcon />&nbsp;<b>General Journal Voucher</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/CPV')}>
                                        <ReceiptIcon />&nbsp;<b>Cash Payment Voucher</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/CRV')}>
                                        <ReceiptIcon />&nbsp;<b>Cash Receipt Voucher</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/BPV')}>
                                        <ReceiptIcon />&nbsp;<b>Bank Payment Voucher</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/BRV')}>
                                        <ReceiptIcon />&nbsp;<b>Bank Receipt Voucher</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/DebitNote')}>
                                        <ReceiptIcon />&nbsp;<b>Debit Note</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/CreditNote')}>
                                        <ReceiptIcon />&nbsp;<b>Credit Note</b>
                                    </Item>
                                </Stack>
                            </>
                        )}

                        {SelectedModule === 'Masters' && (
                            <>
                                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Masters Menu</b></Divider>
                                <Stack
                                    spacing={{ xs: 1, sm: 2 }}
                                    direction="row"
                                    useFlexGap
                                    sx={{ flexWrap: 'wrap' }}
                                >
                                    {MainMenuShowing.Sales === 1 && (
                                        <>
                                            <Item onClick={() => navigate('/Customer')}>
                                                <FaceRetouchingNaturalIcon />&nbsp;<b>Customer</b>
                                            </Item>
                                        </>
                                    )}
                                    {MainMenuShowing.Purchase === 1 && (
                                        <>
                                            <Item onClick={() => navigate('/Items')}>
                                                <FactCheckIcon />&nbsp;<b>Item</b>
                                            </Item>
                                            <Item onClick={() => navigate('/Supplier')}>
                                                <PeopleAltIcon />&nbsp;<b>Suppler</b>
                                            </Item>
                                        </>
                                    )}
                                    <Item onClick={() => navigate('/Branch_Create')}>
                                        <StorefrontIcon />&nbsp;<b>Branch Create</b>
                                    </Item>
                                    <Item onClick={() => navigate('/Location')}>
                                        <LocationOnIcon />&nbsp;<b>Location</b>
                                    </Item>
                                    {/* {MainMenuShowing.Payments === 1 && (
                                        <>
                                            <Item onClick={() => navigate('/Bank')}>
                                                <AssuredWorkloadIcon />&nbsp;<b>Banks</b>
                                            </Item>
                                        </>
                                    )} */}
                                    <Item onClick={() => navigate('/User')}>
                                        <PersonAddAltIcon />&nbsp;<b>User</b>
                                    </Item>
                                    <Item onClick={() => navigate('/Login_Logs')}>
                                        <ListAltIcon />&nbsp;<b>Login Logs</b>
                                    </Item>
                                    {(MainMenuShowing.Sales === 1 && MainMenuShowing.Purchase === 1) && (
                                        <Item onClick={() => navigate('/UOMMaster')}>
                                            <StraightenIcon />&nbsp;<b>UOM Master</b>
                                        </Item>
                                    )}
                                    {MainMenuShowing.Payments === 1 && (
                                        <>
                                            <Item onClick={() => navigate('/GroupMaster')}>
                                                <BallotIcon />&nbsp;<b>Account Group Master</b>
                                            </Item>
                                            <Item onClick={() => navigate('/LedgerMaster')}>
                                                <ListAltIcon />&nbsp;<b>Account General Ledger</b>
                                            </Item>
                                        </>
                                    )}
                                    {/* <Item onClick={() => navigate('/GSTMaster')}>
                                        <ToggleOnIcon />&nbsp;<b>GST Config's</b>
                                    </Item> */}
                                </Stack>
                            </>
                        )}

                        {MainMenuShowing.Configs === 1 && (
                            <>
                                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Purchase & Sales Config</b></Divider>
                                <Stack
                                    spacing={{ xs: 1, sm: 2 }}
                                    direction="row"
                                    useFlexGap
                                    sx={{ flexWrap: 'wrap' }}
                                >
                                    <Item onClick={() => navigate('/PriceUpdate')}>
                                        <PriceChangeIcon />&nbsp;<b>Price Update</b>
                                    </Item>
                                    <Item onClick={() => navigate('/ItemMapping')}>
                                        <VerticalSplitIcon />&nbsp;<b>Supplier Item Mapping</b>
                                    </Item>
                                    <Item onClick={() => navigate('/ItemBoxQty')}>
                                        <InventoryIcon />&nbsp;<b>Item Box Qty Update</b>
                                    </Item>
                                    <Item onClick={() => navigate('/ItemUOMMapping')}>
                                        <SchemaIcon />&nbsp;<b>UOM Mapping</b>
                                    </Item>
                                    {/* <Item onClick={() => navigate('/GroupCreate')}>
                                        <WidgetsIcon />&nbsp;<b>Group Create</b>
                                    </Item> */}
                                    <Item onClick={() => navigate('/BillPrint')}>
                                        <ReceiptIcon />&nbsp;<b>Bill Re-Print</b>
                                    </Item>
                                    <Item onClick={() => navigate('/GodownPassMapping')}>
                                        <WarehouseIcon />&nbsp;<b>Godown Pass Item Mapping</b>
                                    </Item>
                                </Stack>
                            </>
                        )}

                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Reports</b></Divider>
                        <Stack
                            spacing={{ xs: 1, sm: 2 }}
                            direction="row"
                            useFlexGap
                            sx={{ flexWrap: 'wrap' }}
                        >
                            <Item onClick={() => navigate('/Report')} sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }}>
                                <ReportIcon />&nbsp;<b>Reports</b>
                            </Item>
                        </Stack>
                        <Divider style={{ borderColor: '#1677ff', }} />
                    </div>
                </TabPanel>

                <TabPanel value="2">
                    <div>
                        <Chart SalesCount={SalesCount} PurchaseCount={PurchaseCount} SalesReturnCount={SalesReturnCount} PurchaseReturnCount={PurchaseReturnCount} />
                    </div>
                </TabPanel>

                <TabPanel value="3">
                    <div className="mt-2 p-2 bg-white rounded-lg shadow-md">
                        <Divider style={{ borderColor: '#1677ff' }}>
                            <b style={{ fontSize: '14px', color: '#1677ff' }}>🛒 Re-Order List</b>
                        </Divider>

                        {ROLDetails && ROLDetails.length > 0 && (
                            <div className="mb-2 mt-2" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

                                {/* Supplier Filter */}
                                <div className="" style={{ width: '50%' }}>
                                    <Select
                                        style={{ width: '100%' }}
                                        placeholder="Select Supplier"
                                        showSearch
                                        optionFilterProp="label"
                                        value={SelectedSupplier}
                                        onChange={(value) => setSelectedSupplier(value)}
                                        onSearch={(value) => setSelectedSupplier(value)}
                                    >
                                        <Select.Option value="All">All Suppliers</Select.Option>
                                        {[...new Map(ROLDetails.map(item => [item.MappedSupplierID, item.MappedSupplierName])).entries()]
                                            .filter(([id, name]) => id != null && name != null)
                                            .map(([id, name]) => (
                                                <Select.Option key={id} value={id}>
                                                    {name}
                                                </Select.Option>
                                            ))}
                                    </Select>
                                </div>

                                {/* Action Buttons */}
                                <div className="">
                                    <Chip
                                        size="medium"
                                        icon={<BackupIcon />}
                                        label="Export To Excel (All)"
                                        color="primary"
                                        variant="outlined"
                                        onClick={() => ExportToExcel(ROLDetails)}
                                        className="hover:shadow-md cursor-pointer"
                                    />
                                    &emsp;
                                    <Chip
                                        size="medium"
                                        icon={<ShoppingCartCheckoutIcon />}
                                        label="Generate PO"
                                        color="success"
                                        variant="filled"
                                        onClick={() => {
                                            if (selectedItems.length === 0) {
                                                alert('Please select at least one item.');
                                                return;
                                            }
                                            navigate('/PurchaseOrderCreate', { state: { ROLDatas: selectedItems, SupplierID: SelectedSupplier } });
                                        }}
                                        className="hover:shadow-md cursor-pointer"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Table */}
                        <TableContainer component={Paper} sx={{ boxShadow: 2, borderRadius: 2 }}>
                            <Table sx={{ minWidth: 650 }} size="small">
                                <TableHead style={{ background: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                                    <TableRow>
                                        {(
                                            SelectedSupplier === "All"
                                                ? ["S.No", "HSN", "Item Name", "Re Order Level", "Current Stock", "Re Order Qty"]
                                                : ["S.No", "HSN", "Item Name", "Re Order Level", "Current Stock", "Re Order Qty", "Action"]
                                        ).map((header, idx) => (
                                            <TableCell
                                                key={idx}
                                                align={idx < 3 ? "left" : "right"}
                                            >
                                                <b style={{ color: 'white' }}>{header}</b>
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {ROLDetails.length > 0 ? (
                                        ROLDetails
                                            .filter(row => SelectedSupplier === null || SelectedSupplier === '' || SelectedSupplier === 'All' || row.MappedSupplierID === SelectedSupplier)
                                            .map((row, index) => (
                                                <TableRow key={index} hover>
                                                    <TableCell align="center">{index + 1}</TableCell>
                                                    <TableCell>{row.HSN}</TableCell>
                                                    <TableCell>{row.ItemName}</TableCell>
                                                    <TableCell align="right">{row.ROL}</TableCell>
                                                    <TableCell align="right">
                                                        <b style={{ color: row.Stock == 0 ? 'red' : 'black' }}>{row.Stock}</b>
                                                    </TableCell>
                                                    <TableCell align="right">{row.ROQ}</TableCell>
                                                    {SelectedSupplier !== "All" && (
                                                        <TableCell align="right">
                                                            <Checkbox
                                                                checked={selectedItems.some(i => i.ItemName === row.ItemName)}
                                                                onChange={() => handleItemCheck(row)}
                                                                color="primary"
                                                            />
                                                        </TableCell>
                                                    )}
                                                </TableRow>
                                            ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={7} align="center">
                                                <Text type="danger"><b>No Data Found!</b></Text>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </div>
                </TabPanel>

                <TabPanel value="4">
                    <div style={{ padding: "15px", fontSize: "16px", color: "#333" }}>
                        <ul style={{ listStyleType: "none", padding: 0 }}>
                            <li><b>1.</b> Press <b className="text-dark">Enter</b> to move focus to the <b className="text-primary">next input box</b>.</li>
                            <li><b>2.</b> Press <b className="text-dark">Shift + Enter</b> to move focus to the <b className="text-primary">previous input box</b>.</li>
                            <li><b>3.</b> On the Purchase and Sales Entry page, press <b className="text-dark">F6</b> to move focus to the <b className="text-primary">added table row</b>.</li>
                            <li><b>4.</b> Press <b className="text-dark">F1</b> to add <b className="text-primary">Rate1</b>.</li>
                            <li><b>5.</b> Press <b className="text-dark">F2</b> to add <b className="text-primary">Rate2</b>.</li>
                            <li><b>6.</b> Press <b className="text-dark">F3</b> to add <b className="text-primary">Rate3</b>.</li>
                            <li><b>7.</b> Press <b className="text-dark">F4</b> to add <b className="text-primary">Rate4</b>.</li>
                            <li><b>8.</b> Press <b className="text-dark">F5</b> to enable the <b className="text-primary">Rate Change</b> option.</li>
                            <li><b>9.</b> Press <b className="text-dark">F8</b> to display the <b className="text-primary">Re Order List</b> modal.</li>
                            <li><b>10.</b> Press <b className="text-dark">F9</b> to display the <b className="text-primary">Shortcut Keys</b> modal.</li>
                            <li><b>11.</b> Press <b className="text-dark">F10</b> to display the <b className="text-primary">Item Rate View</b> modal.</li>
                        </ul>
                    </div>
                </TabPanel>
            </TabContext>


            <GodownPassCreate
                isModalOpen={isModalGPassOpen}
                setIsModalOpen={setIsModalGPassOpen}
            />

            <span className="text-small" style={{ float: 'right', fontSize: '0.75rem', textAlign: 'right', marginRight: '40px', marginBottom: '20px', marginTop: '-30px' }}>
                <b>
                    Powered By &nbsp;
                    <span style={{ cursor: 'pointer' }}>
                        <a href='https://grsystems.co.in/' target='_blank'>
                            <i className="animated-text">
                                <u style={{ color: '#38d50e' }}>GR Systems</u>
                            </i>
                        </a>
                    </span>
                </b>
            </span>

            <style>
                {`
                    @keyframes infiniteAnimation {
                        0% {
                            transform: scaleX(1);
                        }
                        50% {
                            transform: scaleX(1.1);
                        }
                        100% {
                            transform: scaleX(1);
                        }
                    }

                    .animated-text {
                        display: inline-block;
                        animation: infiniteAnimation 2s infinite;
                        transform-origin: bottom;
                    }
                `}
            </style>
        </>
    );
}

