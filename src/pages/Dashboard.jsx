import { useRef, useState } from "react";
import {
  Box,
  IconButton,
  Paper,
  Tab,
  Tabs,
  Typography,
  Autocomplete,
  TextField,
  Button,
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DataTable from "../components/datatable/DataTable";
import DonationForm from "./DonationForm";
import DonationDialogForm from "./DonationDialogForm";

const initialRows = [
  {
    slNo: 1,
    donorName: "Ramesh Kumar",
    locality: "Velandipalayam",
    mobile: "9876543210",
    amount: 1000,
    paymentMode: "Cash",
    raisedBy: "Kamal",
    date: "01-12-2026",
    year: "2026",
  },
  {
    slNo: 2,
    donorName: "Suresh Babu",
    locality: "Saibaba Colony",
    mobile: "9876543211",
    amount: 2500,
    paymentMode: "UPI",
    raisedBy: "Karthick",
    date: "02-12-2026",
    year: "2026",
  },
];

const Dashboard = () => {
  const [tabValue, setTabValue] = useState(0);
  const [rows, setRows] = useState(initialRows);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [selectedYear, setSelectedYear] = useState("2026");
  const gridRef = useRef(null);

  const donationYears = ["2027", "2026"];

  const handleEditClick = (row) => {
    setSelectedDonation(row);
    setEditOpen(true);
  };

  const handleDialogClose = () => {
    setEditOpen(false);
    setSelectedDonation(null);
  };

  const handleSave = (updated) => {
    // TODO: call your update API here
    setRows((prev) =>
      prev.map((r) => (r.slNo === updated.slNo ? updated : r))
    );
    handleDialogClose();
  };

  const handleDownloadCSV = () => {
    gridRef.current?.api?.exportDataAsCsv({
      fileName: `Donation_History_${selectedYear}.csv`,
      columnKeys: [
        "slNo",
        "donorName",
        "locality",
        "mobile",
        "amount",
        "paymentMode",
        "raisedBy",
        "date",
      ],
    });
  };

  const handleDelete = (donation) => {
    // TODO: call your delete API here
    setRows((prev) => prev.filter((r) => r.slNo !== donation.slNo));
    handleDialogClose();
  };

  const donationHistoryColumns = [
    { headerName: "Serial No", field: "slNo" },
    { headerName: "Donor Name", field: "donorName" },
    { headerName: "Locality", field: "locality" },
    { headerName: "Mobile", field: "mobile" },
    { headerName: "Amount", field: "amount" },
    { headerName: "Payment Mode", field: "paymentMode" },
    { headerName: "Raised By", field: "raisedBy" },
    { headerName: "Date", field: "date" },
    {
      headerName: "Action",
      field: "action",
      sortable: false,
      filter: false,
      width: 100,
      cellRenderer: (params) => (
        <IconButton
          size="small"
          aria-label="Edit donation"
          onClick={() => handleEditClick(params.data)}
          sx={{ color: "#681C32" }}
        >
          <EditOutlinedIcon fontSize="small" />
        </IconButton>
      ),
    },
  ];

  return (
    <Box>
      <Paper
        elevation={0}
        sx={{
          borderRadius: 3,
          backgroundColor: "#FFFFFF",
          border: "1px solid #E8D9C8",
          overflow: "hidden",
        }}
      >
        <Tabs
          value={tabValue}
          onChange={(_, newValue) => setTabValue(newValue)}
          sx={{
            borderBottom: "1px solid #E8D9C8",
            "& .MuiTab-root": { fontWeight: 600, color: "#681C32" },
            "& .Mui-selected": { color: "#681C32 !important" },
            "& .MuiTabs-indicator": { backgroundColor: "#681C32" },
          }}
        >
          <Tab label="Donation Form" />
          <Tab label="Donation History" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {tabValue === 0 && (
            <Box>
              <DonationForm />
            </Box>
          )}

          {tabValue === 1 && (
            <Box>
              {/* Toolbar */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 2,
                  mb: 2.5,
                }}
              >
                {/* Left - Donation Year */}
                <Box sx={{ width: { xs: "100%", sm: 300 } }}>
                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#3B2A2F",
                      mb: 0.75,
                    }}
                  >
                    Donation Year / நன்கொடை ஆண்டு
                  </Typography>

                  <Autocomplete
                    size="small"
                    options={donationYears}
                    value={selectedYear}
                    onChange={(_, newValue) => {
                      if (newValue) setSelectedYear(newValue);
                    }}
                    disableClearable
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Select year"
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            backgroundColor: "#FFFCF8",
                            borderRadius: 2,
                            minHeight: 42,
                            "& fieldset": {
                              borderColor: "#E8D9C8",
                            },
                            "&:hover fieldset": {
                              borderColor: "#681C32",
                            },
                            "&.Mui-focused fieldset": {
                              borderColor: "#681C32",
                            },
                          },
                        }}
                      />
                    )}
                  />
                </Box>

                {/* Right - Download CSV */}
                <Button
                  variant="contained"
                  // startIcon={<DownloadOutlinedIcon />}
                  onClick={handleDownloadCSV}
                  disableElevation
                  sx={{
                    height: 42,
                    px: 2.5,
                    mt: { xs: 0, sm: 2.5 },
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 600,
                    backgroundColor: "#681C32",
                    "&:hover": {
                      backgroundColor: "#521426",
                    },
                  }}
                >
                  Download CSV
                </Button>
              </Box>

              {/* Donation Table */}
              <DataTable
                ref={gridRef}
                rows={rows}
                columns={donationHistoryColumns}
                pagination={true}
                paginationPageSize={10}
              />
            </Box>
          )}
        </Box>
      </Paper>

      <DonationDialogForm
        open={editOpen}
        donation={selectedDonation}
        onClose={handleDialogClose}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </Box>
  );
};

export default Dashboard;