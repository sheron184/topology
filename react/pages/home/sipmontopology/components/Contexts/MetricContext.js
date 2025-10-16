import React from "react";
import '@reactflow/node-resizer/dist/style.css';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import './context.css';
import styled from "@emotion/styled";
import States from "../utils/States.js";

const StyledTypography = styled(Typography)`font-size:0.8rem; margin-bottom: 5px;`;
const SpanStyled = styled('span')`margin-left: 5px`;

const MetricContext = ({ item, beData }) => {
    const lastCheckDate = new Date(beData.last_state_check * 1000).toString().split('GMT')[0];

    return (
        <>
            <div style={{
                padding: "6px",
                zIndex: 9999,
                fontSize: '15px',
                width: '475px'
            }}>
                <div>
                    <StyledTypography style={{ fontWeight: "bold" }} variant="h6" className="h5" gutterBottom>
                        Metric <span>{`( Last State Check ${lastCheckDate} )`}</span>
                    </StyledTypography>

                    <Divider />
                </div>
                <div style={{ marginTop: '6px' }}>
                    <div>
                        <StyledTypography className="p" variant="body2" gutterBottom>
                            Metric Name <SpanStyled>-</SpanStyled> <SpanStyled>{item.data.general.metric_name}</SpanStyled>
                        </StyledTypography>
                        <StyledTypography className="p" variant="body2" gutterBottom>
                            Host Name <SpanStyled>-</SpanStyled> <SpanStyled>{item.data.general.host_name}</SpanStyled>
                        </StyledTypography>
                        <StyledTypography className="p" variant="body2" gutterBottom>
                            Service Description <SpanStyled>-</SpanStyled> <SpanStyled>{item.data.general.service_description}</SpanStyled>
                        </StyledTypography>
                    </div>
                    <div>
                        <StyledTypography
                            className="p"
                            sx={{
                                backgroundColor: States.metric[beData.state].color,
                                borderRadius: '3px',
                                padding: '1px 3px'
                            }}
                            variant="body2"
                            gutterBottom>
                            State <SpanStyled>-</SpanStyled> <SpanStyled>{States.metric[beData.state]['label']}</SpanStyled>
                        </StyledTypography>
                        <StyledTypography className="p" variant="body2" gutterBottom>
                            Current Value <SpanStyled>-</SpanStyled> <SpanStyled>{beData.current_value}{beData.unit_name}</SpanStyled>
                        </StyledTypography>
                    </div>
                </div>
            </div>
        </>
    )
}

export default MetricContext;