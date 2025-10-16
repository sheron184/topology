import React, { useEffect, useState } from 'react';
import { Menu } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import Paper from '@mui/material/Paper';
import styled from "@emotion/styled";
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import MenuIcon from '@mui/icons-material/Menu';
import LockOpenIcon from '@mui/icons-material/LockOpen';

import HostContext from '../../Contexts/HostContext';
import ServiceContext from '../../Contexts/ServiceContext';
import HostGroupContext from '../../Contexts/HostGroupContext';
import ServiceGroupContext from '../../Contexts/ServiceGroupContext';

const ContextCards = {
    'host': HostContext,
    'service': ServiceContext,
    'hostgroup': HostGroupContext,
    'servicegroup': ServiceGroupContext
}

const StyledTypography = styled(Typography)`font-size:0.7rem`;
const StyledIconButton = styled(IconButton)`padding:5px; height:24px; width:24px;`;

const StateColors = {
    "0": "#61B615",
    "1": "#DC143C",
    "2": "#DC0303",
    "3": "blue",
    "4": "gray"
}

const EdgeContextCard = ({
    open,
    onClose,
    anchorEl,
    anchorReference,
    anchorPosition,
    edge,
    container,
    handleEdit,
    unlockEdge
}) => {
    const [beData, setBeData] = useState(null);

    let ContextComponent = null;

    useEffect(() => {
        if (edge.be_data) {
            setBeData(edge.be_data);
        } else {
            setBeData(null);
        }
    }, []);

    if (edge.data.general.type) {
        ContextComponent = ContextCards[edge.data.general.type];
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
                    container={container}
                    onMouseLeave={onClose}
                    PopperProps={{
                        disablePortal: true,
                        container: anchorEl, // same as fullscreen container
                    }}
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
                    }}
                >
                    <div style={{
                        minWidth: '220px',
                        overflowY: 'hidden'
                    }}>
                        <div style={{ padding: '5px 5px 0px 0px', overflowY: 'hidden' }}>
                            <div style={{ display: 'flex', justifyContent: 'end' }}>
                                <Tooltip title="Refresh">
                                    <StyledIconButton
                                        onClick={onClose}
                                        aria-label="close"
                                        size="small"
                                        color="#ccc">
                                        <RefreshIcon sx={{ fontSize: '18px' }} />
                                    </StyledIconButton>
                                </Tooltip>
                                <Tooltip title="Unlock">
                                    <StyledIconButton
                                        onClick={(event) => unlockEdge(edge)}
                                        aria-label="close"
                                        size="small"
                                        color="#ccc">
                                        <LockOpenIcon sx={{ fontSize: '18px' }} />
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
                            {beData !== null ?
                                <ContextComponent
                                    item={edge}
                                    onClose={onClose}
                                    beData={beData}
                                    type="edge"
                                    handleEdit={() => handleEdit(edge)}
                                />
                                : null}
                        </div>
                    </div>
                </Menu> : <></>}
        </>
    );
};

export default EdgeContextCard;
