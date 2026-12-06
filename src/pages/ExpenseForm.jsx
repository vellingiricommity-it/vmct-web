import { useState } from "react";
import {
    Box,
    Button,
    InputAdornment,
    Paper,
    TextField,
    Typography,
    IconButton,
    MenuItem,
} from "@mui/material";

import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';


const BRAND = "#681C32";
const BRAND_DARK = "#521426";
const BORDER = "#E8D9C8";
const SURFACE = "#FFFCF8";
const ERROR = "#B3261E";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png",
];

const YEARS = ["2027", "2026", "2025", "2024"];

/* ---------- shared styles ---------- */

const inputSx = {
    "& .MuiOutlinedInput-root": {
        backgroundColor: SURFACE,
        borderRadius: 2,
        minHeight: 48,
        "& fieldset": { borderColor: BORDER },
        "&:hover fieldset": { borderColor: BRAND },
        "&.Mui-focused fieldset": {
            borderColor: BRAND,
            borderWidth: 2,
        },
    },
    "& .MuiFormHelperText-root": {
        marginLeft: 0.5,
    },
};

/* ---------- label-on-top wrapper ---------- */

const Field = ({ label, htmlFor, required, error, sx, children }) => (
    <Box sx={sx}>
        <Typography
            component="label"
            htmlFor={htmlFor}
            sx={{
                display: "block",
                mb: 0.75,
                fontSize: 14,
                fontWeight: 600,
                color: error ? ERROR : "#3B2A2F",
            }}
        >
            {label}
            {required && (
                <Box
                    component="span"
                    sx={{ color: ERROR, ml: 0.5 }}
                    aria-hidden
                >
                    *
                </Box>
            )}
        </Typography>
        {children}
    </Box>
);

/* ---------- responsive grid ---------- */

const span = (sm, md) => ({
    gridColumn: {
        xs: "auto",
        sm: `span ${sm}`,
        md: `span ${md}`,
    },
    minWidth: 0,
});

const formatFileSize = (bytes) => {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const ExpenseForm = () => {
    const [expenseType, setExpenseType] = useState("");
    const [expenseDescription, setExpenseDescription] = useState("");
    const [amount, setAmount] = useState("");
    const [paidTo, setPaidTo] = useState("");
    const [paymentMadeBy, setPaymentMadeBy] = useState("");
    const [year, setYear] = useState("");

    const [bill, setBill] = useState(null);
    const [fileError, setFileError] = useState("");

    const [touched, setTouched] = useState({});
    const [submitted, setSubmitted] = useState(false);

    const markTouched = (name) => () =>
        setTouched((t) => ({ ...t, [name]: true }));

    // Mandatory field validation
    const errors = {
        expenseType: !expenseType.trim()
            ? "Enter the expense type"
            : "",

        amount: !(Number(amount) > 0)
            ? "Enter an amount greater than 0"
            : "",

        paymentMadeBy: !paymentMadeBy.trim()
            ? "Enter who made the payment"
            : "",

        year: !year ? "Select the year" : "",
    };

    const show = (name) =>
        (submitted || touched[name]) && Boolean(errors[name]);

    const helper = (name) =>
        show(name) ? errors[name] : " ";

    /* ---------- bill upload ---------- */

    const handleBillUpload = (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        setFileError("");
        if (!ALLOWED_TYPES.includes(file.type)) {
            setFileError("Only PDF, JPG, JPEG and PNG files are allowed.");
            return;
        }
        if (file.size > MAX_FILE_SIZE) {
            setFileError("File size must not exceed 5 MB.");
            return;
        }
        setBill(file);
    };

    const handleRemoveBill = () => {
        setBill(null);
        setFileError("");
    };

    /* ---------- submit ---------- */

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitted(true);

        if (Object.values(errors).some(Boolean) || fileError) {
            return;
        }

        const formData = new FormData();
        formData.append("expenseType", expenseType.trim());
        formData.append("expenseDescription", expenseDescription.trim());
        formData.append("amount", Number(amount));
        formData.append("paidTo", paidTo.trim());
        formData.append("paymentMadeBy", paymentMadeBy.trim());
        formData.append("year", year);

        if (bill) {
            formData.append("bill", bill);
        }

        console.log("Expense Form Data:");
        for (const [key, value] of formData.entries()) {
            console.log(key, value);
        }
    };

    /* ---------- clear ---------- */

    const handleClear = () => {
        setExpenseType("");
        setExpenseDescription("");
        setAmount("");
        setPaidTo("");
        setPaymentMadeBy("");
        setYear("");
        setBill(null);
        setFileError("");
        setTouched({});
        setSubmitted(false);
    };

    return (
        <Paper
            elevation={0}
            sx={{
                width: "100%",
                maxWidth: 880,
                mx: "auto",
                overflow: "hidden",
                borderRadius: 3,
                border: `1px solid ${BORDER}`,
                backgroundColor: "#FFFFFF",
                boxShadow: "0 8px 28px rgba(104, 28, 50, 0.07)",
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    px: { xs: 2.5, sm: 4 },
                    py: { xs: 2, sm: 2.5 },
                    borderBottom: `1px solid ${BORDER}`,
                    borderLeft: `5px solid ${BRAND}`,
                    backgroundColor: SURFACE,
                }}
            >
                <Typography
                    variant="h6"
                    component="h2"
                    sx={{
                        fontWeight: 700,
                        color: BRAND,
                        lineHeight: 1.3,
                    }}
                >
                    New Expense / புதிய செலவுப் பதிவு
                </Typography>

                <Typography
                    variant="body2"
                    sx={{ color: "#6B5A5F", mt: 0.25 }}
                >
                    Enter the expense details and upload the bill if available.
                </Typography>
            </Box>

            {/* Form */}
            <Box
                component="form"
                onSubmit={handleSubmit}
                noValidate
                sx={{ p: { xs: 2.5, sm: 4 } }}
            >
                <Box
                    sx={{
                        display: "grid",
                        columnGap: { xs: 2, md: 3 },
                        rowGap: 0.5,
                        gridTemplateColumns: {
                            xs: "1fr",
                            sm: "repeat(2, minmax(0, 1fr))",
                            md: "repeat(6, minmax(0, 1fr))",
                        },
                    }}
                >
                    {/* Expense Type */}
                    <Field
                        label="Expense Type / செலவு வகை"
                        htmlFor="expenseType"
                        required
                        error={show("expenseType")}
                        sx={span(1, 3)}
                    >
                        <TextField
                            id="expenseType"
                            fullWidth
                            placeholder="e.g. Travel, Food, Transport"
                            value={expenseType}
                            onChange={(e) => setExpenseType(e.target.value)}
                            onBlur={markTouched("expenseType")}
                            error={show("expenseType")}
                            helperText={helper("expenseType")}
                            sx={inputSx}
                        />
                    </Field>

                    {/* Amount */}
                    <Field
                        label="Amount / செலவுத் தொகை"
                        htmlFor="amount"
                        required
                        error={show("amount")}
                        sx={span(1, 3)}
                    >
                        <TextField
                            id="amount"
                            fullWidth
                            placeholder="0"
                            value={amount}
                            onChange={(e) =>
                                setAmount(
                                    e.target.value.replace(/[^\d.]/g, "")
                                )
                            }
                            onBlur={markTouched("amount")}
                            error={show("amount")}
                            helperText={helper("amount")}
                            inputProps={{ inputMode: "decimal" }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        ₹
                                    </InputAdornment>
                                ),
                            }}
                            sx={inputSx}
                        />
                    </Field>

                    {/* Year Dropdown */}
                    <Field
                        label="Year / ஆண்டு"
                        htmlFor="year"
                        required
                        error={show("year")}
                        sx={span(1, 3)}
                    >
                        <TextField
                            id="year"
                            select
                            fullWidth
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                            onBlur={markTouched("year")}
                            error={show("year")}
                            helperText={helper("year")}
                            sx={inputSx}
                        >
                            {YEARS.map((y) => (
                                <MenuItem key={y} value={y}>
                                    {y}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Field>

                    {/* Payment Made By */}
                    <Field
                        label="Payment Made By / கட்டணம் செலுத்தியவர்"
                        htmlFor="paymentMadeBy"
                        required
                        error={show("paymentMadeBy")}
                        sx={span(1, 3)}
                    >
                        <TextField
                            id="paymentMadeBy"
                            fullWidth
                            placeholder="Enter name of the person"
                            value={paymentMadeBy}
                            onChange={(e) =>
                                setPaymentMadeBy(e.target.value)
                            }
                            onBlur={markTouched("paymentMadeBy")}
                            error={show("paymentMadeBy")}
                            helperText={helper("paymentMadeBy")}
                            sx={inputSx}
                        />
                    </Field>

                    {/* Expense Description */}
                    <Field
                        label="Expense Description / செலவின் விவரம்"
                        htmlFor="expenseDescription"
                        sx={span(1, 3)}
                    >
                        <TextField
                            id="expenseDescription"
                            fullWidth
                            placeholder="Enter expense description"
                            value={expenseDescription}
                            onChange={(e) =>
                                setExpenseDescription(e.target.value)
                            }
                            sx={inputSx}
                        />
                    </Field>

                    {/* Paid To */}
                    <Field
                        label="Paid To / பணம் பெற்றவர்"
                        htmlFor="paidTo"
                        sx={span(1, 3)}
                    >
                        <TextField
                            id="paidTo"
                            fullWidth
                            placeholder="Enter recipient name"
                            value={paidTo}
                            onChange={(e) => setPaidTo(e.target.value)}
                            sx={inputSx}
                        />
                    </Field>

                    {/* Bill Upload */}
                    <Field
                        label="Upload Bill / பில் பதிவேற்றம்"
                        
                        sx={{
                            ...span(2, 6),
                            mt: 2, // margin top
                        }}
                    >
                        <Box
                            sx={{
                                border: `1px dashed ${fileError ? ERROR : BORDER
                                    }`,
                                borderRadius: 2,
                                backgroundColor: SURFACE,
                                p: 2,
                            }}
                        >
                            {!bill ? (
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        flexWrap: "wrap",
                                        gap: 2,
                                    }}
                                >
                                    <Button
                                        component="label"
                                        variant="outlined"
                                        startIcon={<CloudUploadOutlinedIcon />}
                                        sx={{
                                            height: 42,
                                            borderRadius: 2,
                                            textTransform: "none",
                                            fontWeight: 600,
                                            color: BRAND,
                                            borderColor: BRAND,
                                            "&:hover": {
                                                borderColor: BRAND_DARK,
                                                backgroundColor: "#FDF5F7",
                                            },
                                        }}
                                    >
                                        Choose Bill
                                        <input
                                            type="file"
                                            hidden
                                            accept=".pdf,.jpg,.jpeg,.png"
                                            onChange={handleBillUpload}
                                        />
                                    </Button>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        PDF, JPG, JPEG or PNG (Max 5 MB)
                                    </Typography>
                                </Box>
                            ) : (
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: 1,
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 1.5,
                                            minWidth: 0,
                                        }}
                                    >
                                        <InsertDriveFileOutlinedIcon
                                            sx={{
                                                color: BRAND,
                                                fontSize: 32,
                                            }}
                                        />

                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography
                                                variant="body2"
                                                fontWeight={600}
                                                noWrap
                                            >
                                                {bill.name}
                                            </Typography>

                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                {formatFileSize(bill.size)}
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <IconButton
                                        onClick={handleRemoveBill}
                                        aria-label="Remove uploaded bill"
                                        sx={{ color: ERROR }}
                                    >
                                        <DeleteOutlinedIcon />
                                    </IconButton>
                                </Box>
                            )}
                        </Box>

                        <Typography
                            variant="caption"
                            sx={{
                                display: "block",
                                minHeight: 20,
                                mt: 0.5,
                                ml: 0.5,
                                color: fileError ? ERROR : "text.secondary",
                            }}
                        >
                            {fileError || "Optional: Attach the expense bill or receipt."}
                        </Typography>
                    </Field>
                </Box>

                {/* Actions */}
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: {
                            xs: "column-reverse",
                            sm: "row",
                        },
                        justifyContent: { sm: "flex-end" },
                        gap: 1.5,
                        mt: 3,
                        pt: 3,
                        borderTop: `1px solid ${BORDER}`,
                    }}
                >
                    <Button
                        variant="outlined"
                        onClick={handleClear}
                        sx={{
                            minWidth: 140,
                            height: 48,
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 600,
                            borderColor: BRAND,
                            color: BRAND,
                            "&:hover": {
                                borderColor: BRAND_DARK,
                                backgroundColor: "#FDF5F7",
                            },
                        }}
                    >
                        Clear
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disableElevation
                        sx={{
                            minWidth: 160,
                            height: 48,
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 600,
                            backgroundColor: BRAND,
                            "&:hover": {
                                backgroundColor: BRAND_DARK,
                            },
                        }}
                    >
                        Save Expense
                    </Button>
                </Box>
            </Box>
        </Paper>
    );
};

export default ExpenseForm;
