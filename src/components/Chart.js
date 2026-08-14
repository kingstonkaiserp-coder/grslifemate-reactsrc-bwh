import React, { useEffect, useRef } from "react";
import * as echarts from "echarts";

const Chart = ({SalesCount, PurchaseCount, SalesReturnCount, PurchaseReturnCount}) => {
    const chartRef = useRef(null);

    useEffect(() => {
        console.log(SalesCount, PurchaseCount, SalesReturnCount, PurchaseReturnCount)
        if (!chartRef.current) return;
        const myChart = echarts.init(chartRef.current);
        const option = {
            legend: {
                // orient: 'vertical',
                top: "bottom",
            },
            toolbox: {
                show: true,
                feature: {
                    mark: { show: true },
                    dataView: { show: true, readOnly: false },
                    restore: { show: true },
                    saveAsImage: { show: true },
                },
            },
            tooltip: {
                trigger: 'item'
            },
            series: [
                {
                    name: "",
                    type: "pie",
                    radius: [25, 150],
                    center: ["50%", "50%"],
                    roseType: "area",
                    itemStyle: {
                        borderRadius: 8,
                    },
                    data: [
                        { value: PurchaseCount, name: "Purchase" },
                        { value: SalesCount, name: "Sales" },
                        { value: PurchaseReturnCount, name: "Purchase Return" },
                        { value: SalesReturnCount, name: "Sales Return" },
                    ],
                },
            ],
        };

        myChart.setOption(option);

        return () => {
            myChart.dispose();
        };
    }, []);

    return (
        <>
            <div className="m-4">
                <div ref={chartRef} style={{ width: "100%", height: "400px" }} />
            </div>
        </>
    );
};

export default Chart;
