import React, {
    useEffect,
    useRef,
    useContext,
    useState
} from 'react';
import { Link } from 'react-router-dom';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import Divider from '@mui/material/Divider';
import AddIcon from '@mui/icons-material/Add';
import Skeleton from '@mui/material/Skeleton';
import '../assets/index.css';
import { axiosExpress } from './utils/api.js';
import States from './utils/States';
import InsertEmoticonIcon from '@mui/icons-material/InsertEmoticon';
import SentimentDissatisfiedIcon from '@mui/icons-material/SentimentDissatisfied';
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
import DeleteIcon from '@mui/icons-material/Delete';
import { Avatar } from '@mui/material';
import DialogTitle from '@mui/material/DialogTitle';
import Dialog from '@mui/material/Dialog';
import { DialogContent } from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import { BATCH_SIZE } from './lib/constants';

const counterStyles = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '16px',
    color: 'common.white',
    fontSize: '8px',
    marginRight: '3px',
    marginLeft: '4px',
    fontWeight: 'bold',
    cursor: 'pointer',
};

const baseUrl = `${window.location.protocol}//${window.location.hostname}/sipmon/home/sipmontopology/`;

const MainPage = () => {
    const [dashboards, setDashboards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filteredDashboards, setFilteredDashboards] = useState([]);
    const [filter, setFilter] = useState('');
    const [shareDialogOpen, setShareDialogOpen] = useState(false);
    const [sharingMap, setSharingMap] = useState(null);
    const [user, setUser] = useState(null);
    const [users, setUsers] = useState([]);
    const labelRef = useRef(null);
    async function pollingMaps(batch) {
        await axiosExpress.get(`/maps/acl/all?states=1&batch=${batch}`).then(async (res) => {
            // Update received data
            setDashboards((prev) => prev.concat(res.data.data));
            setFilteredDashboards((prev) => prev.concat(res.data.data));
            // Remove loader
            setLoading(false);
            // If the receive is less than batchsize means all are fetched
            if (res.data.batch === BATCH_SIZE) {
                // Next polling cycle
                pollingMaps(batch + 1);
            } else {
                return;
            }
        });
    }

    async function initData() {
        try {
            const apiReqs = [
                axiosExpress.get(`/acl/user`),
                axiosExpress.get('/acl/all_users')
            ];
            const [getAclUser, getUsers] = await Promise.all(apiReqs);
            setUser(getAclUser.data);

            // Fetch all users
            setUsers(getUsers.data);

            await pollingMaps(0);

        } catch (error) {
            setDashboards([]);
        }
    }

    async function test() {
        await axiosExpress.get('/hosts').then((res) => {
            console.log(res.data);
        });
    }

    useEffect(() => {
        initData();
        // test();
    }, []);

    const pickstateEmoji = (state) => {
        if (state === 0) {
            return <InsertEmoticonIcon color="success" />;
        }
        if (state === 1) {
            return <SentimentVeryDissatisfiedIcon color="error" />;
        }
        if (state === 2) {
            return <SentimentDissatisfiedIcon color="warning" />;
        } else {
            return '🤔';
        }
    };

    const handleMouseEnter = function (card) {
        const labelElement = document.getElementById(`label_${card.id
            }`)

        if (labelElement !== null) {
            if (card.label.length > 14)
                labelElement.classList.add('marquee-content');
        }

    }

    const handleMouseLeave = function (card) {
        const labelElement = document.getElementById(`label_${card.id}`)

        if (labelElement !== null) {
            if (card.label.length > 14) {
                labelElement.classList.remove('marquee-content');
                labelElement.classList.remove('initial-marquee');
                labelElement.classList.remove('animating');
            }
        }

    }

    const GridCardItem = ({ card }) => {
        const [renaming, setRenaming] = useState(false);
        const [anchorEl, setAnchorEl] = React.useState(null);
        const [title, setTitle] = useState(card.title);

        const handleClose = () => {
            setAnchorEl(null);
        };

        const open = Boolean(anchorEl);
        const id = open ? `menu-item-${card.id}` : undefined;

        const handleKeyDown = async (event, map_id) => {
            if (event.key === 'Enter') {
                await axiosExpress.put(`/maps/rename/${map_id}`, { title: title }).then(res => {
                    console.log(res)
                }).catch(err => {
                    console.log(err)
                })

                card.title = title;
                setRenaming(false);
            }
        }

        const handleDelete = (map_id) => {
            if (confirm('Are you sure?')) {

                axiosExpress.delete(`/maps/delete/${map_id}`).then(response => {
                    setAnchorEl(null);
                    initData();
                }).catch(error => {

                    console.log(error);
                    setAnchorEl(null);
                })
            }
        }

        const handleExport = (jsonData) => {
            const filename = jsonData.title;
            jsonData = {
                map: {
                    ...jsonData,
                    id: jsonData.id.split('_')[0] + "_" + Date.now()
                }
            }
            // Convert JSON to a string
            const jsonString = JSON.stringify(jsonData, null, 2);

            // Create a blob with the JSON data
            const blob = new Blob([jsonString], { type: 'application/json' });

            // Create a temporary anchor element
            const anchor = document.createElement('a');
            anchor.href = URL.createObjectURL(blob);
            anchor.download = filename;

            // Trigger the download
            document.body.appendChild(anchor);
            anchor.click();

            // Clean up
            document.body.removeChild(anchor);
            URL.revokeObjectURL(anchor.href);

            setAnchorEl(null);
        }

        const handleShare = (map) => {
            setSharingMap(map);
            setShareDialogOpen(true);
        }

        return (
            <>
                <Grid
                    item
                    xs={12}
                    sm={6}
                    md={4}
                    lg={3}
                    onMouseLeave={() => { handleMouseLeave(card) }}
                    onMouseOver={() => { handleMouseEnter(card) }}>
                    <Link to={`/home/sipmontopology?view=${card.id}`} style={{ textDecoration: 'none' }}>
                        <Card
                            sx={{
                                border: `2px solid ${States.map[card.state].color}`,
                                position: 'relative',
                                cursor: 'pointer',
                            }}>
                            <CardContent sx={{ padding: '10px', height: '160px' }}>
                                <Box sx={
                                    {
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: '4px',
                                        position: 'relative'
                                    }
                                }>
                                    {!renaming ?
                                        <Typography variant="body1">{card.title.toUpperCase()}</Typography> :
                                        <Box>
                                            <TextField size="small" variant="outlined"
                                                onChange={
                                                    (event) => {
                                                        setTitle(event.target.value)
                                                    }
                                                }
                                                onKeyDown={
                                                    (event) => {
                                                        handleKeyDown(event, card.id)
                                                    }
                                                }
                                                value={title}>
                                            </TextField>
                                        </Box>
                                    }
                                </Box>
                                <div style={
                                    {
                                        width: '89%',
                                        overflowX: 'hidden'
                                    }
                                }>
                                    <Typography
                                        className={`marquee-label ${card.label.length > 14 && 'initial-marquee'}`}
                                        id={`label_${card.id}`}
                                        ref={labelRef}
                                        variant="body1"
                                        sx={{ fontSize: '14px' }}
                                        color="textSecondary">
                                        {card.label}
                                    </Typography>
                                </div>
                                <Divider sx={{ marginTop: '10px' }} />
                                <div style={{ width: '100%', display: 'flex', marginTop: '8px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <div style={{
                                            display: 'flex',
                                            height: 'fit-content',
                                            alignItems: 'center',
                                            marginRight: '10px'
                                        }}>
                                            <Tooltip title="Hosts" sx={{ width: '50px' }}>
                                                <Typography variant="body1" sx={{ fontSize: '14px' }}>Hosts</Typography>
                                            </Tooltip>
                                        </div>
                                        <div style={{
                                            display: 'flex',
                                            height: 'fit-content',
                                            alignItems: 'center',
                                            marginLeft: '10px'
                                        }}>
                                            <Tooltip title="Up">
                                                <Avatar
                                                    variant="rounded"
                                                    sx={{
                                                        ...counterStyles,
                                                        background: States.host["0"].color,
                                                    }}>
                                                    <Typography variant="caption">{card.hosts["0"].count}</Typography>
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
                                                    <Typography variant="caption">{card.hosts["1"].count}</Typography>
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
                                                    <Typography variant="caption">{card.hosts["2"].count}</Typography>
                                                </Avatar>
                                            </Tooltip>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ width: '100%', display: 'flex', marginTop: '4px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <div style={{
                                            display: 'flex',
                                            height: 'fit-content',
                                            alignItems: 'center',
                                            marginRight: '10px'
                                        }}>
                                            <Tooltip title="Services" sx={{ width: '50px' }}>
                                                <Typography variant="body1" sx={{ fontSize: '14px' }}>Services</Typography>
                                            </Tooltip>
                                        </div>
                                        <div style={{
                                            display: 'flex',
                                            height: 'fit-content',
                                            alignItems: 'center',
                                            marginLeft: '10px'
                                        }}>
                                            <Tooltip title="Ok">
                                                <Avatar
                                                    variant="rounded"
                                                    sx={{
                                                        ...counterStyles,
                                                        background: States.service["0"].color,
                                                    }}>
                                                    <Typography variant="caption">{card.services["0"].count}</Typography>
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
                                                    <Typography variant="caption">{card.services["1"].count}</Typography>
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
                                                    <Typography variant="caption">{card.services["2"].count}</Typography>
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
                                                    <Typography variant="caption">{card.services["3"].count}</Typography>
                                                </Avatar>
                                            </Tooltip>
                                        </div>
                                    </div>
                                </div>
                                <span
                                    style={{
                                        position: 'absolute',
                                        bottom: '0px',
                                        right: '15px'
                                    }}
                                    className="emoji">
                                    {pickstateEmoji(card.state)}
                                </span>
                            </CardContent>
                        </Card>
                    </Link>
                </Grid>
            </>
        )
    }

    const handleClose = () => {
        setShareDialogOpen(false);
    }

    const MapSharingDialog = ({ users, map }) => {
        const [mapUsers, setMapUsers] = useState([]);
        const [options, setOptions] = useState([]);
        const [loading, setLoading] = useState(false);
        const [add, setAdd] = useState(false);
        const [selectedUser, setSelectedUser] = useState({ label: "", value: "" });
        const [selectedType, setSelectedType] = useState("");

        const adminUsers = users.filter((u) => u.admin === "1");

        async function initData() {
            const resp = await axiosExpress.get(`/acl/map_users/${map.id}`);
            setMapUsers(resp.data);
            setOptions(users.filter((u) => {
                if (u.admin !== "1") {
                    if (resp.data.filter((mu) => mu.alias === u.alias).length === 0) {
                        return u;
                    }
                }
            }));
        }

        useEffect(() => {
            initData();
        }, []);

        const handleAddUser = async () => {
            setLoading(true);

            const selUser = users.filter((u) => u.id === selectedUser.value)[0];

            await axiosExpress.post('/acl/add_user', {
                data: {
                    alias: selUser.alias,
                    name: selUser.name,
                    contact: selUser.id,
                    is_admin: selUser.admin === "1" ? 1 : 0,
                    map_id: map.id,
                    map_name: map.title,
                    edit: selectedType === "editor" ? 1 : 0
                }
            }).then(res => {
                setMapUsers(res.data);
                setOptions(users.filter((u) => {
                    if (u.admin !== "1") {
                        if (res.data.filter((mu) => mu.alias === u.alias).length === 0) {
                            return u;
                        }
                    }
                }));
                setSelectedType("");
                setSelectedUser("");
                setLoading(false);
            });
        }

        // const saveMapUsers = async () => {
        //     await axiosExpress.post('/acl/save_users', {
        //         data: mapUsers,
        //         map_id: map.id
        //     });

        //     setOptions(users.filter((u) => {
        //         if (u.admin !== "1") {
        //             if (mapUsers.filter((mu) => mu.alias === u.alias).length === 0) {
        //                 return u;
        //             }
        //         }
        //     }));
        // }

        const handleDelete = async (user) => {
            await axiosExpress.delete(`/acl/delete_user/${user.id}`);

            const up = mapUsers.filter((u) => u.id !== user.id);
            setMapUsers(up);

            // Update options users
            const opts = users.filter((u) => {
                if (u.admin !== "1") {
                    if (up.filter((mu) => mu.alias === u.alias).length === 0) {
                        return u;
                    }
                }
            });

            setOptions(opts);
        }

        useEffect(() => {
            setAdd(!selectedType || !selectedUser)
        }, [selectedType, selectedUser]);

        return (
            <Dialog
                onClose={handleClose}
                open={shareDialogOpen}>
                <DialogContent
                    sx={{
                        minWidth: '420px',
                        minHeight: '420px',
                        padding: '5px',
                        marginBottom: '15px'
                    }}>
                    <DialogTitle>Map Access Rights</DialogTitle>
                    <Box sx={{
                        paddingLeft: '20px',
                        paddingRight: '20px',
                        marginTop: '12px',
                    }}>
                        <div style={{ display: 'flex' }}>
                            <Autocomplete
                                size="small"
                                sx={{ width: '60%' }}
                                disablePortal
                                onInputChange={(event, value) => {
                                    if (value === "") {
                                        setAdd(false);
                                    }
                                }}
                                value={selectedUser}
                                onChange={(event, value) => {
                                    if (value) {
                                        setSelectedUser(value);
                                    }
                                }}
                                id="combo-box-demo"
                                options={options.map((user) => {
                                    return {
                                        label: user.name,
                                        value: user.id
                                    }
                                })}
                                renderInput={(params) => <TextField {...params} label="Contact" />}
                            />
                            <Select
                                sx={{ width: '25%', marginLeft: '5%' }}
                                labelId="demo-simple-select-label"
                                id="demo-simple-select"
                                size="small"
                                value={selectedType}
                                label="Rights"
                                onChange={(e) => setSelectedType(e.target.value)}
                            >
                                <MenuItem value={"viewer"}>Viewer</MenuItem>
                                <MenuItem value={"editor"}>Editor</MenuItem>
                            </Select>
                            <Button
                                size="small"
                                color="primary"
                                onClick={handleAddUser}
                                loading={loading}
                                sx={{ width: '10%', marginLeft: '5%' }}
                                disabled={add}
                                loadingPosition="start"
                                variant="contained"
                            >
                                <span>Add</span>
                            </Button>
                        </div>
                        <Divider sx={{ marginTop: '20px' }} />
                        <Typography sx={{ marginTop: '8px' }}>Map Contacts</Typography>
                        <Box sx={{ marginTop: '12px' }}>
                            {mapUsers.map((u) => {
                                return (
                                    <Paper
                                        key={u.id}
                                        sx={{
                                            padding: '10px',
                                            marginBottom: '8px',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center'
                                        }}>
                                        <Typography>{u.name}</Typography>
                                        <Select
                                            labelId="demo-simple-select-label"
                                            id="demo-simple-select"
                                            size="small"
                                            sx={{ padding: '2px' }}
                                            value={(u.edit) ? "editor" : "viewer"}
                                            label="Rigths"
                                            onChange={(e) => {
                                                setMapUsers((prev) => prev.map((p) => {
                                                    if (p.alias === u.alias) {
                                                        return {
                                                            ...p,
                                                            edit: e.target.value === "viewer" ? 0 : 1
                                                        }
                                                    }
                                                }))
                                            }}
                                        >
                                            <MenuItem value={"viewer"}>Viewer</MenuItem>
                                            <MenuItem value={"editor"}>Editor</MenuItem>
                                        </Select>
                                        <IconButton onClick={() => handleDelete(u)}><DeleteIcon /></IconButton>
                                    </Paper>
                                )
                            })}
                            {adminUsers.map((u) => {
                                return (
                                    <Paper
                                        key={u.id}
                                        sx={{
                                            padding: '10px',
                                            marginBottom: '8px',
                                            display: 'flex',
                                            justifyContent: 'space-between'
                                        }}>
                                        <Typography>{u.name}</Typography>
                                        <Typography variant="caption" sx={{ color: '#ccc', fontStyle: 'italic' }}>Admin</Typography>
                                    </Paper>
                                )
                            })}
                            <Button
                                size="small"
                                color="primary"
                                sx={{ marginTop: '12px' }}
                                onClick={handleClose}
                                variant="outlined"
                            >
                                <span>Done</span>
                            </Button>
                        </Box>
                    </Box>
                </DialogContent>
            </Dialog>
        )
    }

    useEffect(() => {
        if (filter) {
            setFilteredDashboards(dashboards.filter((d) => d.title.toLowerCase().includes(filter.toLowerCase())));
        } else {
            setFilteredDashboards(dashboards);
        }
    }, [filter]);

    return (
        <div
            style={{
                padding: '24px'
            }}>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '20px'
                }}>
                <div
                    style={{
                        display: "flex",
                        alignItems: "center"
                    }}>
                    <Typography
                        sx={{
                            fontWeight: "bold",
                            marginBottom: "0px"
                        }}
                        variant="h6"
                        gutterBottom>
                        Dashboards
                    </Typography>
                    <Tooltip title="Create Dashboard">
                        <div>
                            <a
                                href='/sipmon/dashboard'
                                target="_blank">
                                <Button
                                    size="small"
                                    style={{
                                        minWidth: 'unset',
                                        padding: '2px',
                                        backgroundColor: '#1890ff',
                                        color: '#fff',
                                        height: "fit-content",
                                        marginLeft: '10px'
                                    }}>
                                    <AddIcon sx={{ fontSize: '18px' }} />
                                </Button>
                            </a>
                        </div>
                    </Tooltip>
                </div>
                <TextField
                    sx={{ width: '300px' }}
                    variant='outlined'
                    onChange={(e) => setFilter(e.target.value)}
                    size="small"
                    label="Search" />
            </Box>
            {!loading ?
                <Grid container
                    spacing={2}
                    className="card-list-container">
                    {
                        filteredDashboards.length > 0 ? filteredDashboards.map((card) => (
                            <GridCardItem key={card.id}
                                card={card} />
                        )) : (
                            <Grid item
                                xs={8}>
                                <Typography>No Dashboards Found</Typography>
                            </Grid>
                        )
                    } </Grid> :
                <>
                    <Grid
                        container
                        spacing={2}>
                        <Grid
                            item
                            xs={12}
                            sm={6}
                            md={3}
                            lg={2}>
                            <Skeleton height={180} animation="wave" />
                        </Grid>
                        <Grid
                            item
                            xs={12}
                            sm={6}
                            md={3}
                            lg={2}>
                            <Skeleton height={180} animation="wave" />
                        </Grid>
                        <Grid
                            item
                            xs={12}
                            sm={6}
                            md={3}
                            lg={2}>
                            <Skeleton height={180} animation="wave" />
                        </Grid>
                    </Grid>

                </>}
            {sharingMap ? <MapSharingDialog users={users} map={sharingMap} /> : null}
        </div>
    );
};

export default MainPage;
