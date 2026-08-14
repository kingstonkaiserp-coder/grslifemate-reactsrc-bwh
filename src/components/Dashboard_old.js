import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Stack } from '@mui/material';
import { Backdrop, Paper, CircularProgress, Tab, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from '@mui/material';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import { Divider, message, Typography } from 'antd';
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
} from '@mui/icons-material';
import * as XLSX from 'xlsx';
import BackupIcon from '@mui/icons-material/Backup';
import { useConfig } from "./Includes/ConfigProvider";
import GodownPassCreate from "./Sales/GodownPassCreate";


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
    const [value, setValue] = React.useState('1');
    const [SalesCount, setSalesCount] = useState(0);
    const [PurchaseCount, setPurchaseCount] = useState(0);
    const [SalesReturnCount, setSalesReturnCount] = useState(0);
    const [PurchaseReturnCount, setPurchaseReturnCount] = useState(0);
    const [ROLDetails, setROLDetails] = useState([]);

    const [isModalGPassOpen, setIsModalGPassOpen] = useState(false);

    const ReOrderList = localStorage.getItem('ReOrderList');

    const config = useConfig();

    const { MainMenuShowing } = config;

    useEffect(() => {
        ChartDataLoad();
    }, []);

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

                const storedReOrderList = parseInt(localStorage.getItem('ReOrderList')) || 0;
                const currentReOrderCount = response.data.message.ROL_DETAILS?.length || 0;

                if (currentReOrderCount > storedReOrderList) {
                    AlertMsg("info", "Item ROL Reached.!", 4);
                    localStorage.setItem('ReOrderList', currentReOrderCount);
                }

            }).catch(error => {
                AlertMsg("warning", "No response received.!", 1);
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
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <TabContext value={value}>
                <Box>
                    <TabList onChange={handleChange} aria-label="lab API tabs example">
                        <Tab label={<b>Menu</b>} value="1" />
                        <Tab label={<b>Chart</b>} value="2" />
                        <Tab label={<b>Re Orders</b>} value="3" />
                        <Tab label={<b>Shortcut Keys</b>} value="4" />
                        {/* <Tab label={<b>Notice Board</b>} value="4" /> */}
                    </TabList>
                </Box>
                <TabPanel value="1">

                    <center>
                        <Counters />
                    </center>

                    <div className='mt-2'>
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
                                        <ReceiptLongIcon />&nbsp;<b>Pending Sales Bills</b>
                                    </Item>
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
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/CreditNote')}>
                                        <ReceiptIcon />&nbsp;<b>Debit Note</b>
                                    </Item>
                                    <Item sx={{ flexGrow: 1, padding: '16px', textAlign: 'center' }} onClick={() => navigate('/DebitNote')}>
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
                                    <Item onClick={() => navigate('/Location')}>
                                        <LocationOnIcon />&nbsp;<b>Location</b>
                                    </Item>
                                    {MainMenuShowing.Payments === 1 && (
                                        <>
                                            <Item onClick={() => navigate('/Bank')}>
                                                <AssuredWorkloadIcon />&nbsp;<b>Banks</b>
                                            </Item>
                                        </>
                                    )}
                                    <Item onClick={() => navigate('/User')}>
                                        <PersonAddAltIcon />&nbsp;<b>User</b>
                                    </Item>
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
                    <div className='mt-2'>
                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '12px' }}>Re Order List</b></Divider>
                        {ROLDetails && ROLDetails.length > 0 && (
                            <div className="mb-2 mt-2" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div></div>
                                <div>
                                    <Chip size="small" icon={<BackupIcon />} label="Export To Excel" color="success" onClick={() => ExportToExcel(ROLDetails)} />
                                    &emsp;
                                    <Chip
                                        size="small"
                                        icon={<ShoppingCartCheckoutIcon />}
                                        label="Genrate PO"
                                        color="success"
                                        onClick={() => navigate('/PurchaseOrderCreate',
                                            { state: { ROLDatas: ROLDetails } }
                                        )}
                                    />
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
        </>
    );
}

