import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Odometer from "odometer";
import "odometer/themes/odometer-theme-default.css";
import axios from "axios";
import { BASE_URL } from "../App.js";
import { message } from "antd";
import { Backdrop, CircularProgress } from "@mui/material";
import { useSwipeable } from "react-swipeable";

const Stats = () => {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(true);
    const [messageApi, contextHolder] = message.useMessage();
    const [currentSet, setCurrentSet] = useState(0);
    const [names, setNames] = useState([]);
    const [values, setValues] = useState([]);
    const [urls, setUrls] = useState([]);
    const [error, setError] = useState(false);

    const refs = useRef([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const { data } = await axios.post(`${BASE_URL}/CommonApi`, { type: "DashBoardAmountLoad" });

            if (!data?.message?.Heading || !data?.message?.value || !data?.message?.URL_Path) {
                throw new Error("Invalid API response");
            }

            const newNames = Object.values(data.message.Heading);
            const newValues = Object.values(data.message.value).map(v => v || 0);
            const newUrls = Object.values(data.message.URL_Path).map(url => url || "");

            setNames(newNames);
            setValues(newValues);
            setUrls(newUrls);

            refs.current = newValues.map(() => React.createRef());

        } catch (error) {
            console.error("Error fetching data:", error);
            setError(true);
            AlertMsg("error", "Failed to load data", 2);
        } finally {
            setSpinning(false);
        }
    };

    useEffect(() => {
        if (values.length > 0) {
            values.forEach((value, index) => createOdometer(refs.current[index], value));
        }
    }, [values]);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({ type, content: msg, duration });
    };

    const createOdometer = (el, value) => {
        if (!el?.current || el.current.dataset.initialized) return;

        const odometer = new Odometer({
            el: el.current,
            value: 0,
            format: "(,ddd)",
        });

        el.current.dataset.initialized = "true";

        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    odometer.update(value);
                }
            });
        }, { threshold: 0.9 });

        observer.observe(el.current);
    };

    const handleRedirect = (urlPath) => {
        if (urlPath) {
            navigate(urlPath);
        }
    };

    const totalSlides = Math.ceil(names.length / 4);
    const handlers = useSwipeable({
        onSwipedLeft: () => setCurrentSet(prev => (prev + 1) % totalSlides),
        onSwipedRight: () => setCurrentSet(prev => (prev - 1 + totalSlides) % totalSlides),
    });

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>

            <div {...handlers} className="stats-wrapper">
                {error ? (
                    <div className="error-message">Failed to load stats. Please try again later.</div>
                ) : (
                    <>
                        <div className="slider-container">
                            {[...Array(totalSlides)].map((_, set) => (
                                <div key={set} className={`stats-container ${currentSet === set ? "active" : ""}`}>
                                    {names.slice(set * 4, set * 4 + 4).map((name, i) => {
                                        const index = set * 4 + i;
                                        const urlPath = urls[index];

                                        return (
                                            <div
                                                key={index}
                                                className="stat"
                                                onClick={() => handleRedirect(urlPath)}
                                                style={{ cursor: urlPath ? "pointer" : "default" }}
                                            >
                                                <div className="odometer-container">
                                                    <span className="currency-symbol">₹</span>
                                                    <div ref={refs.current[index]} className="odometer">0</div>
                                                </div>
                                                <div className="type"><b>{name}</b></div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>

                        <div className="dot-indicators">
                            {[...Array(totalSlides)].map((_, set) => (
                                <span key={set} className={`dot ${currentSet === set ? "active" : ""}`} onClick={() => setCurrentSet(set)}></span>
                            ))}
                        </div>
                    </>
                )}
            </div>

            <style jsx>{`
                .stats-wrapper {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    width: 100%;
                    padding: 20px 0;
                }

                .slider-container {
                    display: flex;
                    width: 100%;
                    overflow: hidden;
                    position: relative;
                }

                .stats-container {
                    display: grid;
                    gap: 10px;
                    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                    margin: 15px auto;
                    flex: 1 0 100%;
                    transition: transform 0.5s ease-in-out;
                    transform: translateX(${currentSet * -100}%);
                }

                .stat {
                    background: linear-gradient(1deg, #7b81ec, #3bd1d3);
                    padding: 9px;
                    text-align: center;
                    color: #fff;
                    border-radius: 20px;
                    min-width: 150px;
                    box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
                    transition: transform 0.3s ease-in-out;
                }

                .stat:hover {
                    transform: scale(1.01);
                    box-shadow: inset 0px 0px 15px rgba(26, 24, 24, 0.68), 
                                0px 4px 10px rgba(0, 0, 0, 0.3);
                }

                .odometer-container {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 20px;
                    font-weight: bold;
                }

                .currency-symbol {
                    font-size: 20px;
                    font-weight: bold;
                    margin-right: 5px;
                }

                .type {
                    font-size: 13px;
                    margin-top: 5px;
                }

                .dot-indicators {
                    display: flex;
                    justify-content: center;
                    margin-top: 15px;
                }

                .dot {
                    width: 10px;
                    height: 10px;
                    margin: 0 5px;
                    background-color: #bbb;
                    border-radius: 50%;
                    cursor: pointer;
                    transition: background-color 0.3s ease-in-out;
                }

                .dot.active {
                    background-color: #007bff;
                    transform: scale(1.2);
                }

                .error-message {
                    color: red;
                    font-size: 16px;
                    font-weight: bold;
                    text-align: center;
                    margin-top: 10px;
                }

                @media (max-width: 700px) {
                    .stats-container {
                        grid-template-columns: 1fr 1fr;
                    }

                    .stat {
                        min-width: 120px;
                    }

                    .odometer-container {
                        font-size: 20px;
                    }
                }
            `}</style>
        </>
    );
};

export default Stats;
