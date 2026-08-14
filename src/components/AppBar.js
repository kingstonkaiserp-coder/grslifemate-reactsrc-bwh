import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';

import { AppBar, Box, Toolbar, Typography, IconButton, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, ListSubheader, Collapse, Divider, MenuItem, Menu } from '@mui/material';

import { message } from 'antd';
import {
    Menu as MenuIcon,
    AccountCircle,
    Dashboard as DashboardIcon,
    Assessment as ReportIcon,
    ExpandLess,
    ExpandMore,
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
    DisplaySettings as DisplaySettingsIcon,
    ShoppingCartCheckout as ShoppingCartCheckoutIcon,
    Replay as ReplayIcon,
    Warehouse as WarehouseIcon,
    SwapHoriz as SwapHorizIcon,
    NextPlan as NextPlanIcon,
    OfflinePin as OfflinePinIcon,
    AddTask as AddTaskIcon,
    PriceChange as PriceChangeIcon,
    ReceiptLong as ReceiptLongIcon,
    FaceRetouchingNatural as FaceRetouchingNaturalIcon,
    Payments as PaymentsIcon,
    AccountBalanceWallet as AccountBalanceWalletIcon,
    AssuredWorkload as AssuredWorkloadIcon,
    SettingsSuggest as SettingsSuggestIcon,
    VerticalSplit as VerticalSplitIcon,
    Widgets as WidgetsIcon,
    AssignmentReturn as AssignmentReturnIcon,
    Receipt as ReceiptIcon,
    Inventory as InventoryIcon,
    Logout as LogoutIcon,
    Ballot as BallotIcon,
    ListAlt as ListAltIcon,
    Newspaper as NewspaperIcon,
    AdminPanelSettings as AdminPanelSettingsIcon,
    HomeRepairService as HomeRepairServiceIcon,
    Money as MoneyIcon,
    AccountBalance as AccountBalanceIcon,
    Straighten as StraightenIcon,
    Schema as SchemaIcon,
    ToggleOn as ToggleOnIcon,
    Storefront as StorefrontIcon,
} from '@mui/icons-material';
import screenfull from 'screenfull';

import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';

import { useConfig } from "./Includes/ConfigProvider";
import ItemRateModel from "./Includes/ItemRateModel"
import ShortcutModel from "./Includes/ShortcutModel"
import ROLModel from "./Includes/ROLModel";
import GodownPassCreate from "./Sales/GodownPassCreate";

export default function MenuAppBar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [auth, setAuth] = React.useState(true);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [NonSerialNoOpen, setNonSerialNoOpen] = useState(false);
    const [BatchWiseOpen, setBatchWiseOpen] = useState(false);
    const [SerialNoWiseOpen, setSerialNoWiseOpen] = useState(false);
    const [StockTransferOpen, setStockTransferOpen] = useState(false);
    const [MastersOpen, setMastersOpen] = useState(false);
    const [PaymentsOpen, setPaymentsOpen] = useState(false);
    const [AccountsOpen, setAccountsOpen] = useState(false);
    const [PurchaseOpen, setPurchaseOpen] = useState(false);
    const [SalesOpen, setSalesOpen] = useState(false);
    const [StockOpen, setStockOpen] = useState(false);
    const [ConfigOpen, setConfigOpen] = useState(false);
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [isModalGPassOpen, setIsModalGPassOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    const config = useConfig();
    const { MainMenuShowing } = config;

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');
    const CompanyName = localStorage.getItem('CompanyName');
    const UserType = localStorage.getItem('UserType');
    const Sales_layout = localStorage.getItem('Sales_layout');

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 768);
        };
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const textStyle = {
        fontWeight: 1000,
        fontStretch: 'expanded',
        letterSpacing: '2px',
        whiteSpace: 'nowrap',
    };

    let truncatedText = null;
    if (CompanyName) {
        if (location.pathname === '/Dashboard') {
            truncatedText = isMobile ? `${CompanyName.substring(0, 17)}...` : CompanyName;
        } else {
            truncatedText = isMobile ? `${CompanyName.substring(0, 11)}...` : CompanyName;
        }
    } else {
        truncatedText = 'GRS SHOP';
    }

    useEffect(() => {
        setNonSerialNoOpen(false);
        setBatchWiseOpen(false);
        setSerialNoWiseOpen(false);
        setPurchaseOpen(false);
        setSalesOpen(false);
        setPaymentsOpen(false);
        setAccountsOpen(false);
        setMastersOpen(false);
        setStockOpen(false);
        setStockTransferOpen(false);
        setConfigOpen(false);
    }, [drawerOpen]);

    useEffect(() => {

        const handleKeyDown = (e) => {
            const functionKeys = ["F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12"];
            if (functionKeys.includes(e.key)) {
                e.preventDefault();
            }
        };

        if (!UserID && (location.pathname !== '/' || location.pathname !== '/login')) {
            messageApi.open({
                type: 'error',
                content: 'Login Failed.!!',
                duration: 2,
            });
            localStorage.clear();
            navigate('/');
        }

        let dStr = atob("CiAgICAgICAgICAgIF8gIF9fICAgXyAgICBfICAgXyBfICAgXyAgIF8gICAgXyAgIF8gCiAgICAgICAgICAgfCB8LyAvICAvX1wgfCBcfCB8IFx8IHwgL19cIHwgXHwgfAogICAgICAgICAgIHwgJyA8ICAvIF8gXHwgLmAgfCAuYCB8LyBfIFx8IC5gIHwKICAgICAgICAgICB8X3xfLy9fLyBcX1xffF98X3xfLyBfLyBcX1xffF98IF98CiAgICAgICAg");
        console.log(dStr, '-'.repeat(50));

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [location.pathname]);

    if (location.pathname === '/' || location.pathname === '/login' || location.pathname === '/SalesEntry' || location.pathname === '/SalesEntryEdit' || location.pathname === '/SalesEntryNew' || location.pathname === '/SalesEntry1' || location.pathname === '/SalesEntry2' || location.pathname === '/SalesEntry3') {
        return null;
    }


    const toggleDrawer = (open) => {
        setDrawerOpen(open);
    };

    const handleNonSerialNo = (event) => {
        event.stopPropagation();
        setNonSerialNoOpen(!NonSerialNoOpen);
        setBatchWiseOpen(false);
        setSerialNoWiseOpen(false);
        setPurchaseOpen(false);
        setSalesOpen(false);
        setMastersOpen(false);
        setStockTransferOpen(false);
        setPaymentsOpen(false);
        setConfigOpen(false);
        setAccountsOpen(false);
    };

    const handleBatchWise = (event) => {
        event.stopPropagation();
        setNonSerialNoOpen(false);
        setBatchWiseOpen(!BatchWiseOpen);
        setSerialNoWiseOpen(false);
        setPurchaseOpen(false);
        setSalesOpen(false);
        setMastersOpen(false);
        setStockTransferOpen(false);
        setPaymentsOpen(false);
        setConfigOpen(false);
        setAccountsOpen(false);
    };

    const handleSerialNoWise = (event) => {
        event.stopPropagation();
        setNonSerialNoOpen(false);
        setBatchWiseOpen(false);
        setSerialNoWiseOpen(!SerialNoWiseOpen);
        setPurchaseOpen(false);
        setSalesOpen(false);
        setMastersOpen(false);
        setStockTransferOpen(false);
        setPaymentsOpen(false);
        setConfigOpen(false);
        setAccountsOpen(false);
    };

    const handlePurchaseOpen = (event) => {
        event.stopPropagation();
        setSerialNoWiseOpen(false);
        setNonSerialNoOpen(false);
        setBatchWiseOpen(false);
        setPurchaseOpen(!PurchaseOpen);
        setSalesOpen(false);
        setMastersOpen(false);
        setStockOpen(false);
        setStockTransferOpen(false);
        setPaymentsOpen(false);
        setConfigOpen(false);
        setAccountsOpen(false);
    }

    const handleSalesOpen = (event) => {
        event.stopPropagation();
        setSerialNoWiseOpen(false);
        setNonSerialNoOpen(false);
        setBatchWiseOpen(false);
        setPurchaseOpen(false);
        setSalesOpen(!SalesOpen);
        setMastersOpen(false);
        setStockOpen(false);
        setStockTransferOpen(false);
        setPaymentsOpen(false);
        setConfigOpen(false);
        setAccountsOpen(false);
    }

    const handlePaymentsOpen = (event) => {
        event.stopPropagation();
        setSerialNoWiseOpen(false);
        setNonSerialNoOpen(false);
        setBatchWiseOpen(false);
        setPurchaseOpen(false);
        setSalesOpen(false);
        setMastersOpen(false);
        setStockOpen(false);
        setStockTransferOpen(false);
        setPaymentsOpen(!PaymentsOpen);
        setConfigOpen(false);
        setAccountsOpen(false);
    }

    const handleAccountsOpen = (event) => {
        event.stopPropagation();
        setSerialNoWiseOpen(false);
        setNonSerialNoOpen(false);
        setBatchWiseOpen(false);
        setPurchaseOpen(false);
        setSalesOpen(false);
        setMastersOpen(false);
        setStockOpen(false);
        setStockTransferOpen(false);
        setPaymentsOpen(false);
        setAccountsOpen(!AccountsOpen);
        setConfigOpen(false);
    }

    const handleMastersOpen = (event) => {
        event.stopPropagation();
        setSerialNoWiseOpen(false);
        setNonSerialNoOpen(false);
        setBatchWiseOpen(false);
        setPurchaseOpen(false);
        setSalesOpen(false);
        setMastersOpen(!MastersOpen)
        setStockOpen(false);
        setStockTransferOpen(false);
        setPaymentsOpen(false);
        setConfigOpen(false);
        setAccountsOpen(false);
    }

    const handleConfigOpen = (event) => {
        event.stopPropagation();
        setSerialNoWiseOpen(false);
        setNonSerialNoOpen(false);
        setBatchWiseOpen(false);
        setPurchaseOpen(false);
        setSalesOpen(false);
        setMastersOpen(false)
        setStockOpen(false);
        setStockTransferOpen(false);
        setPaymentsOpen(false);
        setConfigOpen(!ConfigOpen);
        setAccountsOpen(false);
    }

    const handleStockOpen = (event) => {
        event.stopPropagation();
        setSerialNoWiseOpen(false);
        setNonSerialNoOpen(false);
        setBatchWiseOpen(false);
        setPurchaseOpen(false);
        setSalesOpen(false);
        setMastersOpen(false);
        setStockTransferOpen(false);
        setPaymentsOpen(false);
        setStockOpen(!StockOpen);
        setAccountsOpen(false);
    }

    const handleStockTransfer = (event) => {
        event.stopPropagation();
        setSerialNoWiseOpen(false);
        setNonSerialNoOpen(false);
        setBatchWiseOpen(false);
        setPurchaseOpen(false);
        setSalesOpen(false);
        setMastersOpen(false);
        setStockTransferOpen(!StockTransferOpen);
        setPaymentsOpen(false);
        setAccountsOpen(false);
    }

    const handleChange = (event) => {
        setAuth(event.target.checked);
    };

    const handleMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const toggleFullScreen = () => {
        if (screenfull.isEnabled) {
            screenfull.toggle();
            setIsFullScreen(!isFullScreen);
        }
    };

    // const renderLayout = () => {
    //     switch (Sales_layout) {
    //         case '1':
    //             return <ListItemButton sx={{ pl: 4 }} onClick={() => {
    //                 setDrawerOpen(false);
    //                 navigate('/SalesEntry1');
    //             }}>
    //                 <ListItemIcon><AssignmentTurnedInIcon /></ListItemIcon>
    //                 <ListItemText primary="Sales Entry" />
    //             </ListItemButton>;
    //         case '2':
    //             return <ListItemButton sx={{ pl: 4 }} onClick={() => {
    //                 setDrawerOpen(false);
    //                 navigate('/SalesEntry2');
    //             }}>
    //                 <ListItemIcon><AssignmentTurnedInIcon /></ListItemIcon>
    //                 <ListItemText primary="Sales Entry" />
    //             </ListItemButton>;
    //         case '3':
    //             return <ListItemButton sx={{ pl: 4 }} onClick={() => {
    //                 setDrawerOpen(false);
    //                 navigate('/SalesEntry3');
    //             }}>
    //                 <ListItemIcon><AssignmentTurnedInIcon /></ListItemIcon>
    //                 <ListItemText primary="Sales Entry" />
    //             </ListItemButton>;
    //         default:
    //             return <ListItemButton sx={{ pl: 4 }} onClick={() => {
    //                 setDrawerOpen(false);
    //                 navigate('/SalesEntry3');
    //             }}>
    //                 <ListItemIcon><AssignmentTurnedInIcon /></ListItemIcon>
    //                 <ListItemText primary="Sales Entry" />
    //             </ListItemButton>;
    //     }
    // };

    return (
        <>
            {contextHolder}
            <Box sx={{ flexGrow: 1 }}>
                <AppBar position="static">
                    <Toolbar sx={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                        <IconButton edge="start" color="inherit" onClick={() => setDrawerOpen(true)}>
                            <MenuIcon />
                        </IconButton>
                        <Typography variant="h6" sx={{ flexGrow: 1 }}>
                            <span style={textStyle}>
                                {truncatedText}
                            </span>
                        </Typography>
                        {auth && (
                            <div>

                                {(location.pathname !== '/' && location.pathname !== '/login' && location.pathname !== '/SalesEntry' && location.pathname !== '/SalesEntryEdit' && location.pathname !== '/Dashboard') && (
                                    <IconButton
                                        aria-label="fullscreen"
                                        onClick={toggleFullScreen}
                                        style={{ color: '#ffffff' }}
                                    >
                                        <span style={{ fontSize: '10px', fontWeight: '500' }}>
                                            {isFullScreen ? 'Exit Fullscreen' : 'Go Fullscreen'}
                                            {isFullScreen ? (
                                                <FullscreenExitIcon fontSize="small" />
                                            ) : (
                                                <FullscreenIcon fontSize="small" />
                                            )}
                                        </span>
                                    </IconButton>
                                )}
                                &emsp;
                                <IconButton
                                    size="large"
                                    aria-label="account of current user"
                                    aria-controls="menu-appbar"
                                    aria-haspopup="true"
                                    onClick={handleMenu}
                                    color="inherit"
                                >
                                    <AccountCircle />
                                </IconButton>
                                <Menu
                                    id="menu-appbar"
                                    anchorEl={anchorEl}
                                    anchorOrigin={{
                                        vertical: 'top',
                                        horizontal: 'right',
                                    }}
                                    keepMounted
                                    transformOrigin={{
                                        vertical: 'top',
                                        horizontal: 'right',
                                    }}
                                    open={Boolean(anchorEl)}
                                    onClose={handleClose}
                                >
                                    {/* <MenuItem onClick={handleClose}>Profile</MenuItem> */}
                                    <MenuItem
                                        onClick={() => {
                                            handleClose();
                                            localStorage.clear();
                                            setTimeout(() => {
                                                navigate('/');
                                            }, 200);
                                        }}
                                    >Logout</MenuItem>
                                </Menu>
                            </div>
                        )}
                        {/* <IconButton color="inherit">
                            <AccountCircle />
                        </IconButton> */}
                    </Toolbar>
                </AppBar>
            </Box>
            <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
                <Box sx={{ width: 300 }} role="presentation">
                    <List
                        sx={{ width: '100%', maxWidth: 360, bgcolor: 'background.paper' }}
                        subheader={
                            <>
                                <ListSubheader
                                    sx={{
                                        textAlign: 'center',
                                        fontWeight: 'bold',
                                        fontSize: '1.5rem',
                                        color: 'primary.main',
                                        bgcolor: 'background.default',
                                        py: 2,
                                    }}
                                >
                                    <span style={{
                                        backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        fontWeight: 1000,
                                        fontStretch: 'expanded',
                                        letterSpacing: '2px'
                                    }}>
                                        {/* GRS */}
                                        {CompanyName}
                                    </span>
                                    {/* SHOP */}
                                </ListSubheader>
                                <Divider sx={{ height: '2px', width: '100%', bgcolor: 'gray' }} />
                            </>
                        }
                    >
                        {UserType === "AdmiN" && (
                            <>
                                <ListItem disablePadding>
                                    <ListItemButton onClick={() => {
                                        setDrawerOpen(false);
                                        navigate('/aasmkaa');
                                    }}>
                                        <ListItemIcon><AdminPanelSettingsIcon /></ListItemIcon>
                                        <ListItemText primary="Admin Access" />
                                    </ListItemButton>
                                </ListItem>
                                <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />
                            </>
                        )}
                        <ListItem disablePadding>
                            <ListItemButton onClick={() => {
                                setDrawerOpen(false);
                                navigate('/Dashboard');
                            }}>
                                <ListItemIcon>
                                    <DashboardIcon />
                                </ListItemIcon>
                                <ListItemText primary="Dashboard" />
                            </ListItemButton>
                        </ListItem>
                        <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />

                        {/* PURCHASE */}
                        {MainMenuShowing.Purchase === 1 && (
                            <>
                                <ListItemButton onClick={handlePurchaseOpen}>
                                    <ListItemIcon><ShoppingCartIcon /></ListItemIcon>
                                    <ListItemText primary="Purchase" />
                                    {PurchaseOpen ? <ExpandLess /> : <ExpandMore />}
                                </ListItemButton>
                                <Collapse in={PurchaseOpen} timeout="auto" unmountOnExit>
                                    <List component="div" disablePadding>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/PurchaseOrder');
                                        }}>
                                            <ListItemIcon><ShoppingCartCheckoutIcon /></ListItemIcon>
                                            <ListItemText primary="Purchase Order" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/PurchaseEntry');
                                        }}>
                                            <ListItemIcon><AssignmentTurnedInIcon /></ListItemIcon>
                                            <ListItemText primary="Purchase Entry" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/PurchaseReturn')
                                        }}>
                                            <ListItemIcon><ReplayIcon /></ListItemIcon>
                                            <ListItemText primary="Purchase Return" />
                                        </ListItemButton>
                                    </List>
                                </Collapse>
                                <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />
                            </>
                        )}

                        {/* SALES */}
                        {MainMenuShowing.Sales === 1 && (
                            <>
                                <ListItemButton onClick={handleSalesOpen}>
                                    <ListItemIcon><PointOfSaleIcon /></ListItemIcon>
                                    <ListItemText primary="Sales" />
                                    {SalesOpen ? <ExpandLess /> : <ExpandMore />}
                                </ListItemButton>
                                <Collapse in={SalesOpen} timeout="auto" unmountOnExit>
                                    <List component="div" disablePadding>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/SalesBills');
                                        }}>
                                            <ListItemIcon><ReceiptLongIcon /></ListItemIcon>
                                            <ListItemText primary="Quotations" />
                                        </ListItemButton>

                                        {/* {renderLayout()} */}
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/SalesEntry');
                                        }}>
                                            <ListItemIcon><AssignmentTurnedInIcon /></ListItemIcon>
                                            <ListItemText primary="Sales Entry" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/SalesReturn')
                                        }}>
                                            <ListItemIcon><ReplayIcon /></ListItemIcon>
                                            <ListItemText primary="Sales Return" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/OpenSalesReturn')
                                        }}>
                                            <ListItemIcon><AssignmentReturnIcon /></ListItemIcon>
                                            <ListItemText primary="Open Sales Return" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            setIsModalGPassOpen(true)
                                        }}>
                                            <ListItemIcon><NewspaperIcon /></ListItemIcon>
                                            <ListItemText primary="Godown Pass Create" />
                                        </ListItemButton>
                                    </List>
                                </Collapse>
                                <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />
                            </>
                        )}

                        {/* INVENTORY */}
                        {MainMenuShowing.Inventory === 1 && (
                            <>
                                <ListItemButton onClick={handleStockOpen}>
                                    <ListItemIcon><WarehouseIcon /></ListItemIcon>
                                    <ListItemText primary="Inventory" />
                                    {StockOpen ? <ExpandLess /> : <ExpandMore />}
                                </ListItemButton>
                                <Collapse in={StockOpen} timeout="auto" unmountOnExit>
                                    <List component="div" disablePadding >
                                        <ListItemButton onClick={handleStockTransfer} sx={{ pl: 4 }}>
                                            <ListItemIcon><SwapHorizIcon /></ListItemIcon>
                                            <ListItemText primary="Stock Transfer" />
                                            {StockTransferOpen ? <ExpandLess /> : <ExpandMore />}
                                        </ListItemButton>
                                        <Collapse in={StockTransferOpen} timeout="auto" unmountOnExit>
                                            <List component="div" disablePadding>
                                                <ListItemButton sx={{ pl: 6 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/TransferRequest');
                                                }}>
                                                    <ListItemIcon><NextPlanIcon /></ListItemIcon>
                                                    <ListItemText primary="Transfer Request" />
                                                </ListItemButton>

                                                <ListItemButton sx={{ pl: 6 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/TransferApprove')
                                                }}>
                                                    <ListItemIcon><OfflinePinIcon /></ListItemIcon>
                                                    <ListItemText primary="Transfer Approve" />
                                                </ListItemButton>

                                                <ListItemButton sx={{ pl: 6 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/SelfTransfer')
                                                }}>
                                                    <ListItemIcon><AddTaskIcon /></ListItemIcon>
                                                    <ListItemText primary="Self Transfer" />
                                                </ListItemButton>
                                            </List>
                                        </Collapse>
                                        <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />

                                        <ListItemButton onClick={handleNonSerialNo} sx={{ pl: 4 }}>
                                            <ListItemIcon><NonSerialNoIcon /></ListItemIcon>
                                            <ListItemText primary="Non-Serial No" />
                                            {NonSerialNoOpen ? <ExpandLess /> : <ExpandMore />}
                                        </ListItemButton>
                                        <Collapse in={NonSerialNoOpen} timeout="auto" unmountOnExit>
                                            <List component="div" disablePadding>
                                                <ListItemButton sx={{ pl: 6 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/NonSerialNo', { state: { StockModuleType: "Plus" } });
                                                }}>
                                                    <ListItemIcon><AddCircleIcon /></ListItemIcon>
                                                    <ListItemText primary="Stock Plus" />
                                                </ListItemButton>

                                                <ListItemButton sx={{ pl: 6 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/NonSerialNo', { state: { StockModuleType: "Minus", } })
                                                }}>
                                                    <ListItemIcon><RemoveCircleIcon /></ListItemIcon>
                                                    <ListItemText primary="Stock Minus" />
                                                </ListItemButton>
                                            </List>
                                        </Collapse>
                                        <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />

                                        <ListItemButton onClick={handleBatchWise} sx={{ pl: 4 }}>
                                            <ListItemIcon><BatchWiseIcon /></ListItemIcon>
                                            <ListItemText primary="Batch Wise" />
                                            {BatchWiseOpen ? <ExpandLess /> : <ExpandMore />}
                                        </ListItemButton>
                                        <Collapse in={BatchWiseOpen} timeout="auto" unmountOnExit>
                                            <List component="div" disablePadding>
                                                <ListItemButton sx={{ pl: 6 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/BatchWise', { state: { StockModuleType: "Plus" } });
                                                }}>
                                                    <ListItemIcon><AddCircleIcon /></ListItemIcon>
                                                    <ListItemText primary="Stock Plus" />
                                                </ListItemButton>

                                                <ListItemButton sx={{ pl: 6 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/BatchWise', { state: { StockModuleType: "Minus", } })
                                                }}>
                                                    <ListItemIcon><RemoveCircleIcon /></ListItemIcon>
                                                    <ListItemText primary="Stock Minus" />
                                                </ListItemButton>
                                            </List>
                                        </Collapse>
                                        <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />

                                        <ListItemButton onClick={handleSerialNoWise} sx={{ pl: 4 }}>
                                            <ListItemIcon><SerialNoWiseIcon /></ListItemIcon>
                                            <ListItemText primary="Serial Numbers" />
                                            {SerialNoWiseOpen ? <ExpandLess /> : <ExpandMore />}
                                        </ListItemButton>
                                        <Collapse in={SerialNoWiseOpen} timeout="auto" unmountOnExit>
                                            <List component="div" disablePadding>
                                                <ListItemButton sx={{ pl: 6 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/SerialNoWise', { state: { StockModuleType: "Plus" } });
                                                }}>
                                                    <ListItemIcon><AddCircleIcon /></ListItemIcon>
                                                    <ListItemText primary="Stock Plus" />
                                                </ListItemButton>

                                                <ListItemButton sx={{ pl: 6 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/SerialNoWise', { state: { StockModuleType: "Minus", } })
                                                }}>
                                                    <ListItemIcon><RemoveCircleIcon /></ListItemIcon>
                                                    <ListItemText primary="Stock Minus" />
                                                </ListItemButton>
                                            </List>
                                        </Collapse>
                                        <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />
                                    </List>
                                </Collapse>
                                <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />
                            </>
                        )}

                        {/* SERVICE */}
                        {/* {MainMenuShowing.Service === 1 && (
                            <>
                                <ListItemButton //onClick={handleStockOpen}
                                >
                                    <ListItemIcon><HomeRepairServiceIcon /></ListItemIcon>
                                    <ListItemText primary="Service" />
                                    {StockOpen ? <ExpandLess /> : <ExpandMore />}
                                </ListItemButton>
                                <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />
                            </>
                        )} */}

                        {/* PAYMENTS */}
                        {MainMenuShowing.Payments === 1 && (
                            <>
                                <ListItemButton onClick={handlePaymentsOpen}>
                                    <ListItemIcon><PaymentsIcon /></ListItemIcon>
                                    <ListItemText primary="Payments" />
                                    {PaymentsOpen ? <ExpandLess /> : <ExpandMore />}
                                </ListItemButton>
                                <Collapse in={PaymentsOpen} timeout="auto" unmountOnExit>
                                    <List component="div" disablePadding>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/PaymentReceipts');
                                        }}>
                                            <ListItemIcon><AccountBalanceWalletIcon /></ListItemIcon>
                                            <ListItemText primary="Payments-Receipts" />
                                        </ListItemButton>

                                        {MainMenuShowing.Purchase === 1 && (
                                            <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                                setDrawerOpen(false);
                                                navigate('/SupplierSettlement');
                                            }}>
                                                <ListItemIcon><PeopleAltIcon /></ListItemIcon>
                                                <ListItemText primary="Supplier" />
                                            </ListItemButton>
                                        )}
                                        {MainMenuShowing.Sales === 1 && (
                                            <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                                setDrawerOpen(false);
                                                navigate('/CustomerCollection');
                                            }}>
                                                <ListItemIcon><FaceRetouchingNaturalIcon /></ListItemIcon>
                                                <ListItemText primary="Customer" />
                                            </ListItemButton>
                                        )}
                                        {MainMenuShowing.Payments === 1 && (
                                            <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                                setDrawerOpen(false);
                                                navigate('/CashHandover');
                                            }}>
                                                <ListItemIcon><AccountBalanceIcon /></ListItemIcon>
                                                <ListItemText primary="Cash Handover" />
                                            </ListItemButton>
                                        )}
                                    </List>
                                </Collapse>
                                <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />

                                <ListItemButton onClick={handleAccountsOpen}>
                                    <ListItemIcon><MoneyIcon /></ListItemIcon>
                                    <ListItemText primary="Accounts & Finance" />
                                    {AccountsOpen ? <ExpandLess /> : <ExpandMore />}
                                </ListItemButton>
                                <Collapse in={AccountsOpen} timeout="auto" unmountOnExit>
                                    <List component="div" disablePadding>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/GJV');
                                        }}>
                                            <ListItemIcon><ReceiptIcon /></ListItemIcon>
                                            <ListItemText primary="General Journal Voucher" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/CPV');
                                        }}>
                                            <ListItemIcon><ReceiptIcon /></ListItemIcon>
                                            <ListItemText primary="Cash Payment Voucher" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/CRV');
                                        }}>
                                            <ListItemIcon><ReceiptIcon /></ListItemIcon>
                                            <ListItemText primary="Cash Receipt Voucher" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/BPV');
                                        }}>
                                            <ListItemIcon><ReceiptIcon /></ListItemIcon>
                                            <ListItemText primary="Bank Payment Voucher" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/BRV');
                                        }}>
                                            <ListItemIcon><ReceiptIcon /></ListItemIcon>
                                            <ListItemText primary="Bank Receipt Voucher" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/DebitNote');
                                        }}>
                                            <ListItemIcon><ReceiptIcon /></ListItemIcon>
                                            <ListItemText primary="Debit Note" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/CreditNote');
                                        }}>
                                            <ListItemIcon><ReceiptIcon /></ListItemIcon>
                                            <ListItemText primary="Credit Note" />
                                        </ListItemButton>
                                    </List>
                                </Collapse>
                                <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />
                            </>
                        )}

                        {/* MASTERS */}
                        {MainMenuShowing.Masters === 1 && (
                            <>
                                <ListItemButton onClick={handleMastersOpen}>
                                    <ListItemIcon><DisplaySettingsIcon /></ListItemIcon>
                                    <ListItemText primary="Masters" />
                                    {MastersOpen ? <ExpandLess /> : <ExpandMore />}
                                </ListItemButton>
                                <Collapse in={MastersOpen} timeout="auto" unmountOnExit>
                                    <List component="div" disablePadding>
                                        {MainMenuShowing.Sales === 1 && (
                                            <>
                                                <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/Customer');
                                                }}>
                                                    <ListItemIcon><FaceRetouchingNaturalIcon /></ListItemIcon>
                                                    <ListItemText primary="Customer" />
                                                </ListItemButton>
                                            </>
                                        )}
                                        {MainMenuShowing.Purchase === 1 && (
                                            <>
                                                <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/Items');
                                                }}>
                                                    <ListItemIcon><FactCheckIcon /></ListItemIcon>
                                                    <ListItemText primary="Item" />
                                                </ListItemButton>

                                                <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/Supplier');
                                                }}>
                                                    <ListItemIcon><PeopleAltIcon /></ListItemIcon>
                                                    <ListItemText primary="Supplier" />
                                                </ListItemButton>
                                            </>
                                        )}
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/Branch_Create');
                                        }}>
                                            <ListItemIcon><StorefrontIcon /></ListItemIcon>
                                            <ListItemText primary="Branch Create" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/Location');
                                        }}>
                                            <ListItemIcon><LocationOnIcon /></ListItemIcon>
                                            <ListItemText primary="Location" />
                                        </ListItemButton>
                                        {/* {MainMenuShowing.Payments === 1 && (
                                            <>
                                                <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/Bank');
                                                }}>
                                                    <ListItemIcon><AssuredWorkloadIcon /></ListItemIcon>
                                                    <ListItemText primary="Banks" />
                                                </ListItemButton>
                                            </>
                                        )} */}
                                        {(MainMenuShowing.Sales === 1 && MainMenuShowing.Purchase === 1) && (
                                            <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                                setDrawerOpen(false);
                                                navigate('/UOMMaster');
                                            }}>
                                                <ListItemIcon><StraightenIcon /></ListItemIcon>
                                                <ListItemText primary="UOM Master" />
                                            </ListItemButton>
                                        )}
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/User');
                                        }}>
                                            <ListItemIcon><PersonAddAltIcon /></ListItemIcon>
                                            <ListItemText primary="User" />
                                        </ListItemButton>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/Login_Logs');
                                        }}>
                                            <ListItemIcon><ListAltIcon /></ListItemIcon>
                                            <ListItemText primary="Login Logs" />
                                        </ListItemButton>
                                        {MainMenuShowing.Payments === 1 && (
                                            <>
                                                <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/GroupMaster');
                                                }}>
                                                    <ListItemIcon><BallotIcon /></ListItemIcon>
                                                    <ListItemText primary="Account Group Master" />
                                                </ListItemButton>

                                                <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                                    setDrawerOpen(false);
                                                    navigate('/LedgerMaster');
                                                }}>
                                                    <ListItemIcon><ListAltIcon /></ListItemIcon>
                                                    <ListItemText primary="Account General Ledger" />
                                                </ListItemButton>
                                            </>
                                        )}

                                        {/* <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/GSTMaster');
                                        }}>
                                            <ListItemIcon><ToggleOnIcon /></ListItemIcon>
                                            <ListItemText primary="GST Config's" />
                                        </ListItemButton> */}
                                    </List>
                                </Collapse>
                                <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />
                            </>
                        )}

                        {/* PURCHASE & SALES CONFIG */}
                        {MainMenuShowing.Configs === 1 && (
                            <>
                                <ListItemButton onClick={handleConfigOpen}>
                                    <ListItemIcon><SettingsSuggestIcon /></ListItemIcon>
                                    <ListItemText primary="Configs" />
                                    {ConfigOpen ? <ExpandLess /> : <ExpandMore />}
                                </ListItemButton>
                                <Collapse in={ConfigOpen} timeout="auto" unmountOnExit>
                                    <List component="div" disablePadding>
                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/PriceUpdate');
                                        }}>
                                            <ListItemIcon><PriceChangeIcon /></ListItemIcon>
                                            <ListItemText primary="Price Update" />
                                        </ListItemButton>

                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/ItemMapping');
                                        }}>
                                            <ListItemIcon><VerticalSplitIcon /></ListItemIcon>
                                            <ListItemText primary="Item Mapping" />
                                        </ListItemButton>

                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/ItemBoxQty');
                                        }}>
                                            <ListItemIcon><ReceiptIcon /></ListItemIcon>
                                            <ListItemText primary="Box Qty Update" />
                                        </ListItemButton>

                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/ItemUOMMapping');
                                        }}>
                                            <ListItemIcon><SchemaIcon /></ListItemIcon>
                                            <ListItemText primary="UOM Mapping" />
                                        </ListItemButton>

                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/BillPrint');
                                        }}>
                                            <ListItemIcon><InventoryIcon /></ListItemIcon>
                                            <ListItemText primary="Bill Re-Print" />
                                        </ListItemButton>

                                        <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                            setDrawerOpen(false);
                                            navigate('/GodownPassMapping');
                                        }}>
                                            <ListItemIcon><WarehouseIcon /></ListItemIcon>
                                            <ListItemText primary="G-Pass Item Mapping" />
                                        </ListItemButton>

                                        {/* <ListItemButton sx={{ pl: 4 }} onClick={() => {
                                    setDrawerOpen(false);
                                    navigate('/GroupCreate');
                                }}>
                                    <ListItemIcon><WidgetsIcon /></ListItemIcon>
                                    <ListItemText primary="Group Create" />
                                </ListItemButton> */}
                                    </List>
                                </Collapse>
                                <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />
                            </>
                        )}

                        {/* REPORT */}
                        <ListItem disablePadding>
                            <ListItemButton onClick={() => {
                                setDrawerOpen(false);
                                navigate('/Report');
                            }}>
                                <ListItemIcon><ReportIcon /></ListItemIcon>
                                <ListItemText primary="Report" />
                            </ListItemButton>
                        </ListItem>

                        {/* LOGOUT */}
                        <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />
                        <ListItem disablePadding>
                            <ListItemButton onClick={() => {
                                setDrawerOpen(false);
                                handleClose();
                                localStorage.clear();
                                navigate('/');
                            }}>
                                <ListItemIcon><LogoutIcon /></ListItemIcon>
                                <ListItemText primary="Logout" />
                            </ListItemButton>
                        </ListItem>

                        <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />
                        <ListItem disablePadding>
                            <ListItemButton onClick={() => { }}>
                                <b>
                                    <small className='text-muted'>Powered By &emsp;</small>
                                    <span style={{ cursor: 'pointer' }}>
                                        <a href='https://grsystems.co.in/' target='_blank'>
                                            <i className="animated-text">
                                                <u
                                                    style={{
                                                        backgroundImage: "linear-gradient(90deg, #7b81ec, #3bd1d3)",
                                                        WebkitBackgroundClip: "text",
                                                        WebkitTextFillColor: "transparent",
                                                        backgroundClip: "text",
                                                        textDecoration: "underline",
                                                    }}
                                                >
                                                    GR Systems
                                                </u>
                                            </i>

                                        </a>
                                    </span>
                                </b>
                                {/* <ListItemIcon><LogoutIcon /></ListItemIcon>
                                <ListItemText primary="Logout" /> */}
                            </ListItemButton>
                        </ListItem>
                        <Divider sx={{ height: '1px', width: '100%', backgroundColor: 'gray' }} />

                    </List>
                </Box>
            </Drawer>

            <ItemRateModel />
            <ShortcutModel />
            <ROLModel />

            <GodownPassCreate
                isModalOpen={isModalGPassOpen}
                setIsModalOpen={setIsModalGPassOpen}
            />
        </>
    );
}
