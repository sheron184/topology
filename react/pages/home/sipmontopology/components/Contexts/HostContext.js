import React, { useEffect, useState, useRef } from "react";
import Link from "@mui/material/Link";
import "@reactflow/node-resizer/dist/style.css";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import "./context.css";
import styled from "@emotion/styled";
import States from "../utils/States";
import { DataGrid } from "@mui/x-data-grid";
import utilFunc from "../utils/func";
import IconButton from "@mui/material/IconButton";
import Dialog from "@mui/material/Dialog";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import CloseIcon from "@mui/icons-material/Close";

const StyledTypography = styled(Typography)`
  font-size: 0.8rem;
  margin-bottom: 5px;
`;
const StyledHeading = styled(Typography)`
  font-size: 0.9rem;
  font-weight: bold;
`;
const SpanStyled = styled("span")`
  margin-left: 5px;
`;

const HostContext = ({ item, beData, type, handleClose }) => {
    const [fullScreen, setFullScreen] = useState(false);
    const [viewType, setViewType] = useState("normal");
    const lastCheckDate = utilFunc.getDateTime(beData.last_check);

    return (
        <>
            <div
                style={{
                    padding: "3px 6px",
                    zIndex: 9999,
                    fontSize: "15px",
                    width: "475px",
                }}
            >
                <div>
                    <div
                        style={{
                            display: "flex",
                            width: "100%",
                            alignItems: "center",
                            marginBottom: "6px",
                            justifyContent: "space-between",
                        }}
                    >
                        <StyledHeading
                            style={{
                                marginBottom: 0,
                                cursor: "pointer",
                                fontWeight: "bold",
                            }}
                            variant="h6"
                            gutterBottom
                        >
                            Host{" "}
                            <StyledTypography variant="caption">{`( Last State Check - ${lastCheckDate} )`}</StyledTypography>
                        </StyledHeading>
                        <IconButton
                            onClick={(e) => {
                                setFullScreen(true);
                                setViewType("fullscreen");
                            }}
                        >
                            <FullscreenIcon />
                        </IconButton>
                        <Dialog open={fullScreen} handleClose={() => setFullScreen(false)}>
                            <div
                                style={{
                                    width: "fit-content",
                                    padding: "30px",
                                    overflowX: "hidden",
                                    overflowY: "auto",
                                    display: "flex",
                                    textAlign: "left",
                                    flexDirection: "column",
                                    justifyContent: "center",
                                    alignItems: "center",
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "end",
                                        alignSelf: "flex-end",
                                    }}
                                >
                                    <IconButton
                                        onClick={() => {
                                            setFullScreen(false);
                                            handleClose();
                                        }}
                                    >
                                        <CloseIcon />
                                    </IconButton>
                                </div>
                                {/* fixed the Host State Pop-up to fit content */}
                                <StyledHeading style={{ alignSelf: "flex-start" }} variant="body1" gutterBottom>
                                    Host{" "} 
                                    <StyledTypography variant="caption">{`( Last State Check - ${lastCheckDate} )`}</StyledTypography>
                                </StyledHeading>
                                <div style={{ maxWidth: "100%" }}>
                                    {" "}
                                    {/* Ensure inner content fits within the container */}
                                    <Content item={item} beData={beData} />
                                </div>
                            </div>
                        </Dialog>
                    </div>
                    <Divider />
                </div>
                <div>
                    <Content item={item} beData={beData} />
                </div>
            </div>
        </>
    );
};

const Content = ({ beData, item }) => {
    const lastCheckDate = utilFunc.getDateTime(beData.last_check);
    const lastStateChangeDate = utilFunc.getDateTime(beData.last_state_change);
    const nextCheckDate = utilFunc.getNextCheck(beData.last_check);
    const servicesRows = item.other_be_data.services.map((s) => {
        return {
            ...s,
            id: `${s.host_id}_${s.service_id}`,
        };
    });
    const serviceColumns = [
        {
            field: "description",
            headerName: "Name",
            width: 150,
        },
        {
            field: "state",
            renderCell: (params) => <ServiceStateCell params={params} />,
            headerName: "State",
            width: 100,
        },
        {
            field: "output",
            headerName: "Output",
            width: 200,
        },
    ];
    const ServiceStateCell = ({ params }) => {
        return (
            <StyledTypography
                sx={{
                    backgroundColor: States.service[params.row.state].color,
                    textAlign: "center",
                    borderRadius: "3px",
                    padding: "1px 6px",
                    margin:"1px"
                }}
            >
                {States.service[params.row.state].label}
            </StyledTypography>
        );
    };
    return (
        <div style={{ marginTop: "8px" }}>
            <div>
                <StyledTypography
                    sx={{ display: "flex" }}
                    className="p"
                    variant="h6"
                    gutterBottom
                >
                    Host Name <SpanStyled>-</SpanStyled>
                    <Link
                        target="_blank"
                        rel="noreferrer"
                        underline="none"
                        sx={{ marginLeft: "12px" }}
                        href={`${utilFunc.getBaseUrl()}/main.php?p=60101&o=c&host_id=${beData.id ? beData.id : beData.host_id
                            }`}
                    >
                        <Typography sx={{ color: "#03a9f4" }}>{beData.name}</Typography>
                    </Link>
                </StyledTypography>
            </div>
            <div>
                <StyledTypography
                    className="p"
                    sx={{
                        backgroundColor: States.host[beData.state].color,
                        borderRadius: "3px",
                        padding: "1px 3px",
                    }}
                    variant="body2"
                    gutterBottom
                >
                    State <SpanStyled>-</SpanStyled>{" "}
                    <SpanStyled>{States.host[beData.state].label}</SpanStyled>
                </StyledTypography>
            </div>
            <div>
                <StyledTypography className="p" variant="body2" gutterBottom>
                    Output <SpanStyled>-</SpanStyled>{" "}
                    <SpanStyled>{beData.output}</SpanStyled>
                </StyledTypography>
                <StyledTypography className="p" variant="body2" gutterBottom>
                    Last Check <SpanStyled>-</SpanStyled>{" "}
                    <SpanStyled>{lastCheckDate}</SpanStyled>
                </StyledTypography>
                <StyledTypography className="p" variant="body2" gutterBottom>
                    Next Check <SpanStyled>-</SpanStyled>{" "}
                    <SpanStyled>{nextCheckDate}</SpanStyled>
                </StyledTypography>
                <StyledTypography className="p" variant="body2" gutterBottom>
                    Last State Changes <SpanStyled>-</SpanStyled>{" "}
                    <SpanStyled>{lastStateChangeDate}</SpanStyled>
                </StyledTypography>
                <StyledTypography
                    sx={{
                        backgroundColor:
                            States.service[item.other_be_data.summary_state].color,
                        borderRadius: "3px",
                        padding: "1px 3px",
                    }}
                    className="p"
                    variant="body2"
                    gutterBottom
                >
                    Summary State <SpanStyled>-</SpanStyled>{" "}
                    <SpanStyled>
                        {States.service[item.other_be_data.summary_state].label}
                    </SpanStyled>
                </StyledTypography>
                <StyledTypography className="p" variant="body2" gutterBottom>
                    Summary Output <SpanStyled>-</SpanStyled>{" "}
                    <SpanStyled>{item.other_be_data.summary_output}</SpanStyled>
                </StyledTypography>
            </div>
            {servicesRows ? (
                <div style={{ marginTop: "10px" }}>
                    <Divider />
                    <div style={{ marginTop: "5px", marginBottom: "5px" }}>
                        <StyledHeading>Services</StyledHeading>
                    </div>
                    <Divider />
                    {servicesRows.length > 0 ? (
                        <div style={{ marginTop: "8px" }}>
                            <DataGrid
                                initialState={{
                                    pagination: {
                                        paginationModel: {
                                            pageSize: 4,
                                        },
                                    },
                                }}
                                rows={servicesRows}
                                columns={serviceColumns}
                            />
                        </div>
                    ) : (
                        <Typography variant="caption" sx={{ marginTop: "12px" }}>
                            No Services Found
                        </Typography>
                    )}
                </div>
            ) : null}
        </div>
    );
};

export default HostContext;