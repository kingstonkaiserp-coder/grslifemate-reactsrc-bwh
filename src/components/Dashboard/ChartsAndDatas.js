import React, { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from 'react-router-dom';
import * as echarts from "echarts";
import { DatasetComponent, TooltipComponent, GridComponent, LegendComponent } from 'echarts/components';
import { BarChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import { message, Spin, Select, Button, Flex, Progress } from 'antd';
import { Paper, Box, Grid, Tabs, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { SearchOutlined } from '@ant-design/icons';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import axios from 'axios';
import { BASE_URL } from '../../App';
import Models from './Models';
import PaymentsReports from './PaymentsReports';

echarts.use([DatasetComponent, TooltipComponent, GridComponent, LegendComponent, BarChart, CanvasRenderer]);

export default function Charts() {
    const YearWisechartRef = useRef(null);
    const UserWisechartRef = useRef(null);
    const UserWiseChartInstance = useRef(null);  // ✅ New

    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [ShowLoader, setShowLoader] = useState(false);

    const [value, setValue] = useState("1");

    const [StockSelectedItem, setStockSelectedItem] = useState({ OverAll: 0, DefectiveStock: 0, GoodStock: 0 });

    const [UserWiseData, setUserWiseData] = useState([]);
    const [YearWiseChartData, setYearWiseChartData] = useState([]);
    const [NeedToPayDatas, setNeedToPayDatas] = useState([]);
    const [NeedToCollectDatas, setNeedToCollectDatas] = useState([]);
    const [ItemNameList, setItemNameList] = useState([]);
    const [ItemStockList, setItemStockList] = useState([]);
    const [ExpiryItemDetails, setExpiryItemDetails] = useState([]);

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({ type, content: msg, duration });
    };

    useEffect(() => {
        ModelDataLoadFunction();
    }, []);

    const ModelDataLoadFunction = () => {
        setShowLoader(true);
        const datas = { type: "CommonDashboardDataLoad" };

        axios.post(BASE_URL + '/DashboardApi', datas)
            .then(response => {
                setUserWiseData(response.data.message.UserWiseData);
                setNeedToPayDatas(response.data.message.NeedToPay);
                setNeedToCollectDatas(response.data.message.NeedToCollect);
                setItemNameList(response.data.message.ItemNameList);
                setExpiryItemDetails(response.data.message.ExpiryItemList);

                const groupedData = response.data.message.chartDataLoad.reduce((acc, item) => {
                    if (!acc[item.Year]) {
                        acc[item.Year] = {};
                    }
                    acc[item.Year][item.Type] = item.EntryCount;
                    return acc;
                }, {});

                const chartData = [['Year', 'Purchase', 'Purchase Return', 'Sales', 'Sales Return']];
                Object.keys(groupedData).forEach(year => {
                    chartData.push([
                        year,
                        groupedData[year]['Purchase'] || 0,
                        groupedData[year]['Purchase Return'] || 0,
                        groupedData[year]['Sales'] || 0,
                        groupedData[year]['Sales Return'] || 0,
                    ]);
                });
                setYearWiseChartData(chartData);

                // ✅ Setup Pie Chart properly
                const chartDom = UserWisechartRef.current;
                if (!UserWiseChartInstance.current) {
                    UserWiseChartInstance.current = echarts.init(chartDom);
                }
                const chartInstance = UserWiseChartInstance.current;

                const pieData = response.data.message.UserWiseDayCollection.map(item => ({
                    value: (item.Value || 0).toFixed(2),
                    name: item.Label,
                }));

                const pieOption = {
                    tooltip: {
                        trigger: 'item',
                        formatter: '{b} <br/>{c}',
                    },
                    legend: {
                        type: 'scroll',
                        orient: 'vertical',
                        right: 20,
                        top: 0,
                        bottom: 100,
                    },
                    series: [
                        {
                            type: 'pie',
                            radius: ['20%', '60%'],
                            center: ['40%', '50%'],
                            roseType: 'radius',
                            itemStyle: { borderRadius: 5 },
                            label: { show: false },
                            emphasis: { label: { show: false } },
                            data: pieData,
                        },
                    ],
                };

                chartInstance.setOption(pieOption);

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setShowLoader(false);
            });
    };

    useEffect(() => {
        if (!YearWisechartRef.current || YearWiseChartData.length === 0) return;

        const myChart = echarts.init(YearWisechartRef.current);

        const option = {
            legend: {},
            tooltip: {},
            dataset: {
                source: YearWiseChartData
            },
            xAxis: { type: 'category' },
            yAxis: {},
            series: [{ type: 'bar' }, { type: 'bar' }, { type: 'bar' }, { type: 'bar' }]
        };

        myChart.setOption(option);

        const handleResize = () => myChart.resize();
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            myChart.dispose();
        };
    }, [YearWiseChartData]);

    useEffect(() => {
        const handleResize = () => {
            if (UserWiseChartInstance.current) {
                UserWiseChartInstance.current.resize();
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            if (UserWiseChartInstance.current) {
                UserWiseChartInstance.current.dispose();
                UserWiseChartInstance.current = null;
            }
        };
    }, [UserWiseChartInstance]);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const ViewStockDetails = () => {
        setShowLoader(true);
        const data = {
            type: "ItemStockDetailsDashboard",
            ItemCode: StockSelectedItem,
            UserLocation: UserLocation,
        };

        axios.post(BASE_URL + '/DashboardApi', data)
            .then(response => {
                setItemStockList(prevState => ({
                    ...prevState,
                    OverAll: response.data.message.OverAll ?? 0,
                    GoodStock: response.data.message.GoodStock ?? 0,
                    DefectiveStock: response.data.message.DefectiveStock ?? 0,
                }));
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setShowLoader(false);
            });
    };

    const css = `
        .grid-title { font-size: 16px; margin-bottom: 10px; font-weight: 600; color: #2c3e50; text-align: center; }
        .collection-grid { display: flex; flex-direction: column; gap: 10px; width: 100%; }
        .collection-card { display: grid; grid-template-columns: 1fr 1fr 1fr; align-items: center; padding: 10px; font-size: 14px; border-radius: 10px; background-color: #fdfdfd; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08); transition: transform 0.3s, box-shadow 0.3s; animation: slideIn 0.4s ease forwards; width: 100%; }
        .collection-card:hover { transform: translateY(-4px); box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15); }
        .header-row { display: grid; grid-template-columns: 1fr 1fr 1fr; font-weight: bold; background: #e3eaf0; border-radius: 10px; width: 100%; font-size: 14px; padding: 8px 12px; }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes slideIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    `;

    return (
        <>
            {contextHolder}
            <Box className="mt-4">
                <Grid container spacing={3}>
                    {/* Year Wise Chart */}
                    <Grid item xs={12} md={6}>
                        <Paper elevation={3} sx={{ p: 2, borderRadius: 4, height: '100%', }}>
                            <center><h2 className="grid-title"><u>Year Wise Counts</u></h2></center>
                            <Box ref={YearWisechartRef} sx={{ width: '100%', height: { xs: 200, sm: 250, md: 250 } }} />
                        </Paper>
                    </Grid>

                    {/* User-wise Daily Collection */}
                    <Grid item xs={12} md={6}>
                        <Paper elevation={3} sx={{ p: 2, borderRadius: 4, height: '100%', }} onClick={() => { navigate('/PaymentCollectionReport') }}>
                            <center><h2 className="grid-title"><u>User-wise Daily Collection Report</u></h2></center>
                            <div className="collection-grid" style={{ maxHeight: '400px', overflowY: 'auto', borderRadius: '8px' }}>
                                <div className="header-row">
                                    <div>User</div><div>Payment Module</div><div>Amount (₹)</div>
                                </div>
                                <Spin spinning={ShowLoader} className='mt-3'>
                                    {UserWiseData && UserWiseData.length > 0 ? (
                                        UserWiseData.map((data, index) => (
                                            <div className="collection-card" key={index}>
                                                <div>{data.UserName}</div><div>{data.PaymentModule}</div><div>₹{(data.ReceivedAmount|| 0).toFixed(2)}</div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="collection-card">
                                            <div></div>
                                            <div><center><b className="text-danger">Data Not Found.!</b></center></div>
                                            <div></div>
                                        </div>
                                    )}
                                </Spin>
                            </div>
                        </Paper>
                    </Grid>

                    {/* Models component */}
                    <Grid item xs={12}>
                        <Models />
                    </Grid>

                    {/* Pie Chart */}
                    <Grid item xs={12} md={4}>
                        <Paper elevation={3} sx={{ p: 2, borderRadius: 4, height: '100%', }}>
                            <center><h2 className="grid-title"><u>User Wise Collection</u></h2></center>
                            <Box ref={UserWisechartRef} sx={{ width: '100%', height: { xs: 200, sm: 250, md: 300 } }} />
                        </Paper>
                    </Grid>

                    {/* Need To Pay / Collect Table */}
                    <Grid item xs={12} md={8}>
                        <Paper elevation={3} sx={{ p: 0, borderRadius: 4, height: '100%', }}>
                            <TabContext value={value}>
                                <Box sx={{ width: '100%', bgcolor: 'background.paper', boxShadow: 1, borderRadius: 2 }}>
                                    <TabList onChange={handleChange} size="small" variant="fullWidth">
                                        <Tab label="Need To Collect" value="1" />
                                        <Tab label="Need To Pay" value="2" />
                                    </TabList>
                                </Box>
                                {/* Collect */}
                                <TabPanel value="1">
                                    <TableContainer component={Paper} style={{ maxHeight: '400px', overflowY: 'auto', borderRadius: '8px' }}>
                                        <Table size="small">
                                            <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                                                <TableRow>
                                                    <TableCell><b style={{ color: 'white' }}>Customer Name</b></TableCell>
                                                    <TableCell align="right"><b style={{ color: 'white' }}>Total</b></TableCell>
                                                    <TableCell align="right"><b style={{ color: 'white' }}>Received</b></TableCell>
                                                    <TableCell align="right"><b style={{ color: 'white' }}>Pending</b></TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {NeedToCollectDatas.length > 0 ? NeedToCollectDatas.map((row, index) => (
                                                    <TableRow key={row.Name}>
                                                        <TableCell>{row.Name}</TableCell>
                                                        <TableCell align="right">{(row.Total || 0).toFixed(2)}</TableCell>
                                                        <TableCell align="right">{(row.Received || 0).toFixed(2)}</TableCell>
                                                        <TableCell align="right">{(row.Pending || 0).toFixed(2)}</TableCell>
                                                    </TableRow>
                                                )) : (
                                                    <TableRow>
                                                        <TableCell colSpan={4}><center><b className="text-danger">No Data Found.!</b></center></TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </TabPanel>

                                {/* Pay */}
                                <TabPanel value="2">
                                    <TableContainer component={Paper} style={{ maxHeight: '400px', overflowY: 'auto', borderRadius: '8px' }}>
                                        <Table size="small">
                                            <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                                                <TableRow>
                                                    <TableCell><b style={{ color: 'white' }}>Supplier Name</b></TableCell>
                                                    <TableCell align="right"><b style={{ color: 'white' }}>Total</b></TableCell>
                                                    <TableCell align="right"><b style={{ color: 'white' }}>Received</b></TableCell>
                                                    <TableCell align="right"><b style={{ color: 'white' }}>Pending</b></TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {NeedToPayDatas.length > 0 ? NeedToPayDatas.map((row, index) => (
                                                    <TableRow key={row.Name}>
                                                        <TableCell>{row.Name}</TableCell>
                                                        <TableCell align="right">{row.Total}</TableCell>
                                                        <TableCell align="right">{row.Received}</TableCell>
                                                        <TableCell align="right">{row.Pending}</TableCell>
                                                    </TableRow>
                                                )) : (
                                                    <TableRow>
                                                        <TableCell colSpan={4}><center><b className="text-danger">No Data Found.!</b></center></TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </TabPanel>
                            </TabContext>
                        </Paper>
                    </Grid>

                    <Grid item xs={12} md={7}>
                        <Paper elevation={3} sx={{ p: 2, borderRadius: 4, height: '100%', }}>
                            <center><h2 className="grid-title"><u>Item Expiry Details</u></h2></center>

                            <TableContainer component={Paper}>
                                <Table size="small">
                                    <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                                        <TableRow>
                                            <TableCell><b style={{ color: 'white' }}>Item Name</b></TableCell>
                                            <TableCell align="right"><b style={{ color: 'white' }}>Purchase Date</b></TableCell>
                                            <TableCell align="right"><b style={{ color: 'white' }}>Expiry Date</b></TableCell>
                                            <TableCell align="right"><b style={{ color: 'white' }}>Available Quantity</b></TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {Array.isArray(ExpiryItemDetails) && ExpiryItemDetails.length > 0 ? (
                                            ExpiryItemDetails.map((row, index) => (
                                                <TableRow key={row.ItemName || index}>
                                                    <TableCell>{row.ItemName}</TableCell>
                                                    <TableCell align="right">{row.PurchaseDate}</TableCell>
                                                    <TableCell align="right">{row.ExpiryDate}</TableCell>
                                                    <TableCell align="right">{row.AvailableQTY}</TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={4}>
                                                    <center><b className="text-danger">No Data Found.!</b></center>
                                                </TableCell>
                                            </TableRow>
                                        )}

                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Paper>
                    </Grid>

                    <Grid item xs={12} md={5}>
                        <Paper elevation={3} sx={{ p: 2, borderRadius: 4, height: '100%', }}>
                            {/* KANNAN 2 */}
                            <center><h2 className="grid-title"><u>Item Stock Details</u></h2></center>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Select A Item"
                                    showSearch
                                    optionFilterProp="label"
                                    value={StockSelectedItem}
                                    onChange={(value) => setStockSelectedItem(value)}
                                    onSearch={(value) => setStockSelectedItem(value)}
                                    allowClear='true'
                                    required
                                >
                                    {ItemNameList && ItemNameList.length > 0 ? (
                                        ItemNameList.map((row) => (
                                            <option key={row.Value} value={row.Value} label={row.Label}>
                                                {row.Label}
                                            </option>
                                        ))
                                    ) : null}
                                </Select>
                                &emsp;
                                <Button
                                    type="primary"
                                    shape="round"
                                    style={{
                                        background: 'linear-gradient(145deg, #00c6ff, #0072ff)',
                                        borderColor: 'transparent',
                                        boxShadow: '0 8px 16px rgba(0, 114, 255, 0.3)',
                                        color: '#fff',
                                        fontWeight: 'bold',
                                    }}
                                    onClick={ViewStockDetails}
                                    icon={<b><SearchOutlined /></b>}
                                />
                            </div>
                            <Flex wrap="wrap" gap="large" justify="center" align="center" style={{ padding: '20px' }}>
                                <Flex direction="column" align="center" gap="small" style={{ minWidth: 100 }}>
                                    <div>
                                        <Progress
                                            type="circle"
                                            percent={(ItemStockList.OverAll || 0)}
                                            size={60}
                                            format={() => (
                                                <b style={{ color: 'blue' }}>
                                                    {ItemStockList.OverAll || 0}
                                                </b>
                                            )}
                                        />
                                        <br />
                                        <span style={{ fontWeight: 'bold', fontSize: '12px', color: 'blue' }}>Overall Stock</span>
                                    </div>
                                </Flex>

                                <Flex direction="column" align="center" gap="small" style={{ minWidth: 100 }}>
                                    <div>
                                        <Progress
                                            type="circle"
                                            percent={(ItemStockList.GoodStock || 0)}
                                            size={60}
                                            strokeColor="green"
                                            format={() => (
                                                <b style={{ color: 'green' }}>
                                                    {ItemStockList.GoodStock || 0}
                                                </b>
                                            )}
                                        />
                                        <br />
                                        <span style={{ fontWeight: 'bold', color: 'green', fontSize: '12px' }}>Good Stock</span>
                                    </div>
                                </Flex>

                                <Flex direction="column" align="center" gap="small" style={{ minWidth: 100 }}>
                                    <div>
                                        <Progress
                                            type="circle"
                                            percent={(ItemStockList.DefectiveStock || 0)}
                                            size={60}
                                            strokeColor="red"
                                            format={() => (
                                                <b style={{ color: 'red' }}>
                                                    {ItemStockList.DefectiveStock || 0}
                                                </b>
                                            )}
                                        />
                                        <br />
                                        <span style={{ fontWeight: 'bold', color: 'red', fontSize: '12px' }}>Defective Stock</span>
                                    </div>
                                </Flex>
                            </Flex>
                            <br />
                            <center>
                                <span className="text-primary" onClick={() => { navigate('/StockReport') }}><u>View More</u></span>
                            </center>
                        </Paper>
                    </Grid>

                    <Grid item xs={12} md={12}>
                        <PaymentsReports />
                    </Grid>

                </Grid>
                <style>{css}</style>
            </Box >
        </>
    );
}
