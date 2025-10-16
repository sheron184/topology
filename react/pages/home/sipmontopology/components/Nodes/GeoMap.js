import React from 'react';
import GoogleMapReact from 'google-map-react';
import { Handle, useStore, NodeToolbar } from "reactflow";
import { NodeResizer } from '@reactflow/node-resizer';
import { useState, useRef, useEffect } from 'react';
import Typography from '@mui/material/Typography';
import utilFunc from '../utils/func';
import _ from 'lodash';
import { axiosExpress } from '../utils/api.js';
import { getIconName } from "./utils/index";

let api_url = utilFunc.getIconUrl();

const MapObject = ({ text, lat, icon }) => (
    <div>
        <div
            style={{
                display: 'flex',
                justifyContent: "center"
            }}>
            <img
                alt={text}
                style={{ width: '32px', height: '32px' }}
                src={`${api_url}/${icon.dir}/${icon.iconName}`} />
        </div>
        <div
            style={{
                display: 'flex',
                justifyContent: "center",
                marginTop: '10px'
            }}>
            <Typography
                sx={{
                    color: "#222",
                    textAlign: 'center',
                    wordBreak: 'keep-all',
                    width: 'fit-content',
                    fontSize: '14px',
                    backgroundColor: '#fff',
                    padding: '2px 5px',
                    borderRadius: '4px',
                    whiteSpace: 'nowrap'
                }}>
                {text}
            </Typography>
        </div>

    </div>
);

export default function GeoMap({ data, selected }) {
    const node = useStore((state) => state.nodeInternals.get(data.id));
    const [objects, setObjects] = useState([]);
    const [centerCords, setCenterCords] = useState({ lat: 6, lng: 74 });
    const [width, setWidth] = useState(node.width || 400);
    const [height, setHeight] = useState(node.height || 300);
    const [defaultProps] = useState({
        center: {
            lat: parseInt(data.general.lat),
            lng: parseInt(data.general.long),
        },
        zoom: 4
    });
    const [key, setKey] = useState(1);
    const nodeRef = useRef();

    const reactflow_height = parseFloat(window.sessionStorage.getItem('reactflow_height')) || 300;
    const reactflow_width = parseFloat(window.sessionStorage.getItem('reactflow_width')) || 400;

    const handleResize = (event, params) => {
        setWidth(params.width);
        setHeight(params.height);
    };

    const handleMouseLeave = () => {
        // setKey(key + 1);
    };

    function updateGeoData(objects) {
        const object = objects[0];
        const geo_coords = object.db_data.geo_coords.split(',');

        const lat = parseFloat(geo_coords[0]) || 33.865143;
        const long = parseFloat(geo_coords[1]) || 151.209900;

        setCenterCords({ lat, lng: long });
    }

    useEffect(() => {
        initData();
    }, [data]);

    async function initData() {
        const resp = await axiosExpress.post('/geomaps/process', {
            data: {
                objects: data.general.objects
            }
        });

        const objects = [
            ...resp.data.host,
            ...resp.data.service,
            ...resp.data.hostgroup,
            ...resp.data.servicegroup,
        ];

        const enrichedObjects = await Promise.all(
            objects.map(async (object) => {
                if (object.db_data.geo_coords) {
                    const iconName = await getIconName({
                        iconDir: object.icon_set.dir,
                        appearance: {
                            iconSet: object.icon_set.label
                        }
                    }, {
                        ...object.be_data,
                        ...object.other_be_data
                    }, object.type);

                    return {
                        ...object,
                        icon_set: {
                            ...object.icon_set,
                            iconName
                        }
                    };
                }
                return object;
            })
        );

        setObjects(enrichedObjects);
        updateGeoData(enrichedObjects);
    }

    return (
        <div
            onMouseLeave={handleMouseLeave}
            ref={nodeRef}
            key={key}
            style={{
                width: reactflow_width + 6400,
                height: reactflow_height + 2400,
                borderRadius: '10px',
            }}
        >
            <GoogleMapReact
                styles={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '12px',
                }}
                defaultCenter={defaultProps.center}
                center={centerCords}
                bootstrapURLKeys={{ key: "AIzaSyBqKXAzf67dHWYKnvDB1HH8DmP0vXEaPqM" }}
                defaultZoom={defaultProps.zoom}
            >
                {objects.map((object) => {
                    if (object.db_data.geo_coords) {
                        const geo_coords = object.db_data.geo_coords.split(',');

                        return (
                            <MapObject
                                key={object[object.key_prop]}
                                lat={parseFloat(geo_coords[0])}
                                lng={parseFloat(geo_coords[1])}
                                text={object[object.display_prop]}
                                icon={object.icon_set}
                            />
                        );
                    }
                    return null;
                })}
            </GoogleMapReact>
        </div>
    );
}
