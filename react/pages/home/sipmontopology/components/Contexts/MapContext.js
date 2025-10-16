import React, { useEffect, useState, useRef } from "react";
import Link from '@mui/material/Link';
import '@reactflow/node-resizer/dist/style.css';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import './context.css';
import styled from "@emotion/styled";
import States from "../utils/States";
import { DataGrid } from '@mui/x-data-grid';
import utilFunc from "../utils/func";
import Collapse from '@mui/material/Collapse';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { Avatar } from '@mui/material';
import Tooltip from '@mui/material/Tooltip';

const StyledTypography = styled(Typography)`font-size:0.8rem; margin-bottom: 5px;`;
const StyledHeading = styled(Typography)`font-size:0.9rem;font-weight: bold;text-align:left;`;
const SpanStyled = styled('span')`margin-left: 5px`;

const counterStyles = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '20px', // Adjust the initial width of the Avatar
  height: '16px',
  color: 'common.white',
  fontSize: '8px',
  marginRight: '3px',
  marginLeft: '4px',
  fontWeight: 'bold',
  cursor: 'pointer', // Add cursor pointer style
};

const MapContext = ({ item, beData, type }) => {
  const [inHosts, setInHosts] = useState(false);
  const [inServices, setInServices] = useState(false);

  const lastCheckDate = utilFunc.getDateTime(beData.lastCheck);
  const nextCheckDate = utilFunc.getNextCheck(beData.lastCheck);

  const serviceRes = item.be_data.serviceResult;
  const hostRes = item.be_data.hostResult;

  let mapServices = [];
  let mapHosts = [];

  if (item.be_data) {

    mapServices = mapServices.concat(serviceRes["2"].items);
    mapServices = mapServices.concat(serviceRes["1"].items);
    mapServices = mapServices.concat(serviceRes["3"].items);
    mapServices = mapServices.concat(serviceRes["0"].items);

    mapHosts = mapHosts.concat(hostRes["1"].items);
    mapHosts = mapHosts.concat(hostRes["2"].items);
    mapHosts = mapHosts.concat(hostRes["0"].items);

  }

  const serviceColumns = [
    {
      field: 'description',
      headerName: 'Name',
      width: 150
    },
    {
      field: 'state',
      renderCell: (params) => <ServiceStateCell params={params} />,
      headerName: 'State',
      width: 75
    },
    {
      field: 'output',
      headerName: 'Output',
      width: 200
    }
  ];

  const hostColumns = [
    {
      field: 'name',
      headerName: 'Name',
      width: 150
    },
    {
      field: 'state',
      renderCell: (params) => <HostStateCell params={params} />,
      headerName: 'State',
      width: 75
    },
    {
      field: 'output',
      headerName: 'Output',
      width: 200
    }
  ];

  const ServiceStateCell = ({ params }) => {
    return (
      <StyledTypography
        sx={{
          backgroundColor: States.service[params.row.state].color,
          textAlign: 'center',
          borderRadius: '3px',
          padding: '1px'
        }}>
        {States.service[params.row.state].label}
      </StyledTypography>
    )
  }

  const HostStateCell = ({ params }) => {
    return (
      <StyledTypography
        sx={{
          backgroundColor: States.host[params.row.state].color,
          textAlign: 'center',
          borderRadius: '3px',
          padding: '1px'
        }}>
        {States.host[params.row.state].label}
      </StyledTypography>
    )
  }

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <div style={{
        padding: "6px",
        zIndex: 9999,
        fontSize: '15px',
        width: "450px"
      }}>
        <div onClick={(e) => e.stopPropagation()}>
          <StyledHeading variant="body1" gutterBottom>
            Map <StyledTypography variant="caption">{`( Last State Check - ${lastCheckDate.toString().split('GMT')[0]} )`}</StyledTypography>
          </StyledHeading>

          <Divider />
        </div>
        <div style={{ marginTop: '8px' }}>
          <div onClick={(e) => e.stopPropagation()}>
            <StyledHeading
              sx={{ display: 'flex', fontWeight: "bold" }}
              className="p"
              variant="h6"
              gutterBottom>
              Map Name <SpanStyled>-</SpanStyled>
              <Typography
                sx={{
                  marginLeft: '12px',
                  padding: '1px 5px'
                }}>
                {item.data.general.map_name}
              </Typography>
            </StyledHeading>
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <StyledTypography
              className="p"
              sx={{
                backgroundColor: States.map[beData.state].color,
                borderRadius: '3px',
                padding: '1px 3px'
              }}
              variant="body2"
              gutterBottom>
              State <SpanStyled>-</SpanStyled> <SpanStyled>{States.map[beData.state].label}</SpanStyled>
            </StyledTypography>
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <StyledTypography className="p" variant="body2" gutterBottom>
              Summary State <SpanStyled>-</SpanStyled> <SpanStyled>{beData.summary}</SpanStyled>
            </StyledTypography>
            <StyledTypography className="p" variant="body2" gutterBottom>
              Last Check <SpanStyled>-</SpanStyled> <SpanStyled>{lastCheckDate}</SpanStyled>
            </StyledTypography>
            <StyledTypography className="p" variant="body2" gutterBottom>
              Next Check <SpanStyled>-</SpanStyled> <SpanStyled>{nextCheckDate}</SpanStyled>
            </StyledTypography>
          </div>
          <Button
            variant="text"
            fullWidth="true"
            sx={{
              display: 'flex',
              justifyContent: 'space-between'
            }}
            onClick={() => {
              setInHosts((prev) => !prev);
            }}>
            <Typography align="left" variant="body1">Hosts</Typography>
            <Box sx={{ display: 'flex' }}>
              <Tooltip title="Up">
                <Avatar
                  variant="rounded"
                  sx={{
                    ...counterStyles,
                    background: States.host["0"].color,
                  }}>
                  <Typography variant="caption">{hostRes["0"].count}</Typography>
                </Avatar>
              </Tooltip>
              <Tooltip title="Down">
                <Avatar
                  variant="rounded"
                  styles={counterStyles}
                  sx={{
                    ...counterStyles,
                    background: States.host["1"].color,
                  }}>
                  <Typography variant="caption">{hostRes["1"].count}</Typography>
                </Avatar>
              </Tooltip>
              <Tooltip title="Unreachable">
                <Avatar
                  variant="rounded"
                  styles={counterStyles}
                  sx={{
                    ...counterStyles,
                    background: States.host["2"].color,
                  }}>
                  <Typography variant="caption">{hostRes["2"].count}</Typography>
                </Avatar>
              </Tooltip>
            </Box>
            <KeyboardArrowRightIcon />
          </Button>
          <Divider />
          <Collapse in={inHosts}>
            {mapHosts ?
              <div style={{ marginTop: '10px' }}>
                {mapHosts.length > 0 ?
                  <div style={{ marginTop: '8px' }}>
                    <DataGrid
                      getRowId={(params) => {
                        return params.id;
                      }}
                      rows={mapHosts}
                      columns={hostColumns} />
                  </div> : <Typography variant="caption" sx={{ marginTop: '12px' }}>No Hosts Found</Typography>}
              </div>
              : null}
          </Collapse>
          <Button
            variant="text"
            fullWidth="true"
            sx={{
              display: 'flex',
              justifyContent: 'space-between'
            }}
            onClick={() => {
              setInServices((prev) => !prev);
            }}>
            <Typography align="left" variant="body1">Services</Typography>
            <Box sx={{
              display: 'flex'
            }}>
              <Tooltip title="Ok">
                <Avatar
                  variant="rounded"
                  sx={{
                    ...counterStyles,
                    background: States.service["0"].color,
                  }}>
                  <Typography variant="caption">{serviceRes["0"].count}</Typography>
                </Avatar>
              </Tooltip>
              <Tooltip title="Warning">
                <Avatar
                  variant="rounded"
                  styles={counterStyles}
                  sx={{
                    ...counterStyles,
                    background: States.service["1"].color,
                  }}>
                  <Typography variant="caption">{serviceRes["1"].count}</Typography>
                </Avatar>
              </Tooltip>
              <Tooltip title="Critical">
                <Avatar
                  variant="rounded"
                  styles={counterStyles}
                  sx={{
                    ...counterStyles,
                    background: States.service["2"].color,
                  }}>
                  <Typography variant="caption">{serviceRes["2"].count}</Typography>
                </Avatar>
              </Tooltip>
              <Tooltip title="Unknown">
                <Avatar
                  variant="rounded"
                  styles={counterStyles}
                  sx={{
                    ...counterStyles,
                    background: States.service["3"].color,
                  }}>
                  <Typography variant="caption">{serviceRes["3"].count}</Typography>
                </Avatar>
              </Tooltip>
            </Box>
            <KeyboardArrowRightIcon />
          </Button>
          <Collapse in={inServices}>
            {mapServices ?
              <div style={{ marginTop: '10px' }}>
                {mapServices.length > 0 ?
                  <div style={{ marginTop: '8px' }}>
                    <DataGrid
                      getRowId={(params) => {
                        return params.host_id + params.service_id;
                      }}
                      rows={mapServices}
                      columns={serviceColumns} />
                  </div> : <Typography variant="caption" sx={{ marginTop: '12px' }}>No Services Found</Typography>}
              </div>
              : null}
          </Collapse>
        </div>
      </div>
    </div>
  )
}

export default MapContext;