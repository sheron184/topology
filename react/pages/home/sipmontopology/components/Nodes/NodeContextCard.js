import React, { useEffect, useState } from 'react';
import { Menu } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import Paper from '@mui/material/Paper';
import styled from '@emotion/styled';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import ReadMoreIcon from '@mui/icons-material/ReadMore';

import HostContext from '../Contexts/HostContext';
import ServiceContext from '../Contexts/ServiceContext';
import HostGroupContext from '../Contexts/HostGroupContext';
import ServiceGroupContext from '../Contexts/ServiceGroupContext';
import MapContext from '../Contexts/MapContext';

const ContextCards = {
    'host': HostContext,
    'service': ServiceContext,
    'hostgroup': HostGroupContext,
    'servicegroup': ServiceGroupContext,
    'map': MapContext
}

const StyledTypography = styled(Typography)`font-size:0.7rem`;
const StyledIconButton = styled(IconButton)`padding:5px; height:24px; width:24px;`;

const NodeContextCard = ({
    open,
    onClose,
    anchorEl,
    anchorReference,
    anchorPosition,
    node,
    unlockNode
}) => {
    const [beData, setBeData] = useState(null);
    let ContextComponent = null;
    
    useEffect(() => {   
        if (node.be_data) {
            setBeData(node.be_data);
        } else {
            setBeData(null);
        }
    }, []);

    if (node.type) {
        ContextComponent = ContextCards[node.type];
    }

    return (
        <>
            {beData ?
                <Menu
                    anchorEl={anchorEl}
                    open={open}
                    onClose={onClose}
                    anchorReference={anchorReference}
                    anchorPosition={anchorPosition}
                    onMouseLeave={onClose}
                    sx={{
                        position: 'absolute',
                        background: 'transparent',
                        '& .css-6hp17o-MuiList-root-MuiMenu-list': {
                            paddingTop: '0px',
                            paddingBottom: '0px'
                        },
                        '& .MuiMenu-paper': {
                            overflow: 'hidden'
                        },
                        '& .css-r8u8y9': {
                            padding: '0px 0px'
                        }
                    }}
                >
                    <Paper sx={{
                        minWidth: '220px',
                        overflowY: 'hidden',
                        padding: '2px 12px'
                    }}>
                        <div style={{ padding: '5px 5px 0px 0px', overflowY: 'hidden' }}>
                            <div style={{ display: 'flex', justifyContent: 'end' }}>
                                <Tooltip title="View Object">
                                    <StyledIconButton
                                        onClick={(event) => {
                                            if(node.data.action.url){
                                                window.open(node.data.action.url, '_blank');
                                            }
                                        }}
                                        aria-label="close"
                                        size="small"
                                        color="#ccc">
                                        <ReadMoreIcon sx={{ fontSize: '18px' }} />
                                    </StyledIconButton>
                                </Tooltip>
                                <Tooltip title="Unlock">
                                    <StyledIconButton
                                        onClick={(event) => unlockNode(node)}
                                        aria-label="close"
                                        size="small"
                                        color="#ccc">
                                        <LockOpenIcon sx={{ fontSize: '18px' }} />
                                    </StyledIconButton>
                                </Tooltip>
                                <Tooltip title="Refresh">
                                    <StyledIconButton
                                        onClick={onClose}
                                        aria-label="close"
                                        size="small"
                                        color="#ccc">
                                        <RefreshIcon sx={{ fontSize: '18px' }} />
                                    </StyledIconButton>
                                </Tooltip>
                                <Tooltip title="Close">
                                    <StyledIconButton
                                        onClick={onClose}
                                        aria-label="close"
                                        size="small"
                                        color="#ccc">
                                        <CloseIcon sx={{ fontSize: '18px' }} />
                                    </StyledIconButton>
                                </Tooltip>
                            </div>
                        </div>
                        <div>
                            {beData ?
                                <ContextComponent
                                    item={node}
                                    onClose={onClose}
                                    beData={beData}
                                    type="node"
                                    handleEdit={() => handleEdit(node)}
                                />
                                : null}
                        </div>
                    </Paper>
                </Menu> : <></>}
        </>
    );
};

export default NodeContextCard;
