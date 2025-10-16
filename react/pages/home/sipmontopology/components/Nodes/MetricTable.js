import React, { useEffect, useState, useRef } from "react";
import { useStore } from "reactflow";
import '@reactflow/node-resizer/dist/style.css';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';
import { axiosExpress } from "../utils/api.js";
import States from "../utils/States.js";
import '../../assets/nodes.css';

export default function MetricTable({ data, selected }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const node = useStore((s) => s.nodeInternals.get(data.id));
  const [width, setWidth] = useState(node.width);
  const [height, setHeight] = useState(node.height);
  const [fontSize, setFontSize] = useState(5);

  async function initData() {
    const metrics = await axiosExpress.post('/metrics/metric_table', data.general);

    if (!data.general.show_all_metrics) {
      setRows(metrics.data.map((mt) => {
        return {
          ...mt.be_data,
          id: mt.metric_id
        };
      }));
    } else {
      setRows(metrics.data.map((mt) => {
        return {
          ...mt,
          id: mt.metric_id
        }
      }));
    }
    handleResize({ width: node.width, height: node.height });
    setLoading(false);
  }

  const handleResize = (params) => {
    setWidth(params.width);
    setHeight(params.height);
    const newFontSize = Math.max(2, Math.floor(params.height / 50));
    if (width / height < 1.5) {
      setFontSize(5 + newFontSize);
    }
    else if (width / height > 1.5 && width / height < 2.5) {
      setFontSize(5 + newFontSize - 1);
    }
    else if (width / height > 2.5 && width / height < 3.5) {
      setFontSize(5 + newFontSize - 2);
    }
    else if (width / height > 3.5) {
      setFontSize(5 + newFontSize - 3);
    }
  };

  const columns = [
    {
      field: 'metric_name',
      headerName: 'Metric Name',
      renderCell: renderMetricNameCell,
      width: 100,
      flex: 1,
    },
    {
      field: 'current_value',
      headerName: 'Current Value',
      renderCell: renderMetricValueCell,
      width: 60,
    }
  ];

  useEffect(() => {
    initData();

    const TableCronJob = setInterval(() => {
      initData();
    }, 18000); // 18 seconds

    return () => clearInterval(TableCronJob);

  }, []);

  function renderMetricNameCell(params) {
    return (
      <>
        <span>
          {params.row.metric_name}
        </span>
      </>
    )
  }

  function renderMetricValueCell(params) {
    return (
      <>
        <span>
          {params.row.current_value}{params.row.unit_name}
        </span>
      </>
    )
  }
  return (
    <Paper sx={{
      height,
      width,
    }}>
      <DataGrid
        rows={rows}
        loading={loading}
        columns={columns}
        rowHeight={15}
        getRowClassName={(params) => States.metric[params.row.state].row_class_name}
        sx={{
          '& .custom-header': {
            height: '12px !important',
            fontSize: '12px',
            fontWeight: 'bold',
          },
          '& .MuiDataGrid-columnHeaders': {
            minHeight: '12px !important',
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            fontWeight: 'bold',
            fontSize: '6px',
          },
          '& .MuiDataGrid-cellContent': {
            fontSize: '6px',
          },
          '& .css-bgmt0e-MuiButtonBase-root-MuiIconButton-root': {
            cursor: 'pointer',
            width: '15px',
            height: '15px'
          },
          '& .MuiDataGrid-cell': {
            fontSize: () => `${fontSize}px`,
          }
        }}
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 50,
            },
          },
        }}
        checkboxSelection={false}
        disableColumnSelector
        disableColumnFilter
        disableDensitySelector
        disableColumnMenu
        getRowId={(row) => row.metric_id}
        columnHeaderHeight={25}
        pageSizeOptions={[50]}
        hideFooter={true}
        disableRowSelectionOnClick
      />
    </Paper>
  )
}
