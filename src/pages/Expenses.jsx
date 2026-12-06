import { useRef, useState } from "react";
import { Autocomplete, Box, Button, IconButton, Paper, Tab, Tabs, TextField, Typography } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

import DataTable from "../components/datatable/DataTable";
import ExpenseForm from "./ExpenseForm";
import ExpenseDialogForm from "./ExpenseDialogForm";

const initialRows = [
    { slNo: "EXP001", expenseType: "Food", description: "Annadhanam Rice Purchase", amount: 5000, paidTo: "ABC Traders", paymentMadeBy: "", date: "01-12-2026" },
    { slNo: "EXP002", expenseType: "Vegetables", description: "Vegetable Purchase", amount: 2500, paidTo: "Local Market", paymentMadeBy: "", date: "02-12-2026" },
    { slNo: "EXP003", expenseType: "Transport", description: "Goods Transportation", amount: 1200, paidTo: "XYZ Transport", paymentMadeBy: "", date: "03-12-2026" },
    { slNo: "EXP004", expenseType: "Utility", description: "Electricity Bill", amount: 3500, paidTo: "TNEB", paymentMadeBy: "", date: "04-12-2026" },
    { slNo: "EXP005", expenseType: "Maintenance", description: "Kitchen Maintenance", amount: 1800, paidTo: "Service Center", paymentMadeBy: "", date: "05-12-2026" },
];

const Expenses = () => {
    const [tabValue, setTabValue] = useState(0);
    const [rows, setRows] = useState(initialRows);
    const [editOpen, setEditOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [selectedDonation, setSelectedDonation] = useState(null);
    const [selectedYear, setSelectedYear] = useState("2026");
    const gridRef = useRef(null);

    const donationYears = ["2027", "2026"];

    const handleEditClick = (row) => {
        setSelectedExpense(row);
        setEditOpen(true);
    };

    const handleDialogClose = () => {
        setEditOpen(false);
        setSelectedExpense(null);
    };

    const handleSave = (updated) => {
        // TODO: call your update API here (send as FormData if a bill is attached)
        setRows((prev) =>
            prev.map((r) => (r.slNo === updated.slNo ? updated : r))
        );
        handleDialogClose();
    };

    const handleDownloadCSV = () => {
        gridRef.current?.api?.exportDataAsCsv({
            fileName: `Expense_History_${selectedYear}.csv`,
            columnKeys: [
                "slNo",
                "expenseType",
                "description",
                "amount",
                "paidTo",
                "paymentMadeBy",
                "date",
            ],
        });
    };

    const handleDelete = (expense) => {
        // TODO: call your delete API here
        setRows((prev) => prev.filter((r) => r.slNo !== expense.slNo));
        handleDialogClose();
    };

    const expenseColumns = [
        { headerName: "Serial No", field: "slNo" },
        { headerName: "Expense Type", field: "expenseType" },
        { headerName: "Description", field: "description" },
        { headerName: "Amount", field: "amount" },
        { headerName: "Paid To", field: "paidTo" },
        { headerName: "Payment Made By", field: "paymentMadeBy" },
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
                    aria-label="Edit expense"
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
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{
                        borderBottom: "1px solid #E8D9C8",
                        "& .MuiTab-root": { fontWeight: 600, color: "#681C32" },
                        "& .Mui-selected": { color: "#681C32 !important" },
                        "& .MuiTabs-indicator": { backgroundColor: "#681C32" },
                    }}
                >
                    <Tab label="Expense Entry" />
                    <Tab label="Expense History" />
                </Tabs>

                <Box sx={{ p: { xs: 2, sm: 3 } }}>
                    {tabValue === 0 && (
                        <Box>

                            <ExpenseForm />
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
                                {/* Left - Expense Year */}
                                <Box sx={{ width: { xs: "100%", sm: 220 } }}>
                                    <Typography
                                        sx={{
                                            fontSize: 13,
                                            fontWeight: 600,
                                            color: "#3B2A2F",
                                            mb: 0.75,
                                        }}
                                    >
                                       Expense Year / செலவு ஆண்டு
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
                                columns={expenseColumns}
                                pagination={true}
                                paginationPageSize={10}
                            />

                        </Box>

                    )}
                </Box>
            </Paper>

            <ExpenseDialogForm
                open={editOpen}
                expense={selectedExpense}
                onClose={handleDialogClose}
                onSave={handleSave}
                onDelete={handleDelete}
            />
        </Box>
    );
};

export default Expenses;