import { useState } from "react";
import {
    Box,
    Button,
    InputAdornment,
    MenuItem,
    Paper,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from "@mui/material";

const BRAND = "#681C32";
const BRAND_DARK = "#521426";
const BORDER = "#E8D9C8";
const SURFACE = "#FFFCF8";
const ERROR = "#B3261E";

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 3 }, (_, i) => String(currentYear - i));
const PAYMENT_MODES = ["Cash", "UPI"];

/* ---------- shared styles ---------- */

const inputSx = {
    "& .MuiOutlinedInput-root": {
        backgroundColor: SURFACE,
        borderRadius: 2,
        minHeight: 48, // comfortable touch target on phones/tablets
        "& fieldset": { borderColor: BORDER },
        "&:hover fieldset": { borderColor: BRAND },
        "&.Mui-focused fieldset": { borderColor: BRAND, borderWidth: 2 },
    },
    "& .MuiFormHelperText-root": { marginLeft: 0.5 },
};

/* ---------- label-on-top wrapper: labels can never be clipped ---------- */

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
                <Box component="span" sx={{ color: ERROR, ml: 0.5 }} aria-hidden>
                    *
                </Box>
            )}
        </Typography>
        {children}
    </Box>
);

/* ---------- column spans: 1 col (mobile) -> 2 cols (tablet) -> 6 cols (laptop) ---------- */

const span = (sm, md) => ({
    gridColumn: { xs: "auto", sm: `span ${sm}`, md: `span ${md}` },
    minWidth: 0,
});

const DonationForm = () => {
    const [donorName, setDonorName] = useState("");
    const [donorLocality, setDonorLocality] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [amount, setAmount] = useState("");
    const [year, setYear] = useState("");
    const [paymentMode, setPaymentMode] = useState("");
    const [raisedBy, setRaisedBy] = useState("");

    const [touched, setTouched] = useState({});
    const [submitted, setSubmitted] = useState(false);

    const markTouched = (name) => () =>
        setTouched((t) => ({ ...t, [name]: true }));

    const errors = {
        donorName: !donorName.trim() ? "Enter the donor's name" : "",
        donorLocality: !donorLocality.trim() ? "Enter the donor's locality" : "",
        phoneNumber:
            phoneNumber.length !== 10 ? "Enter a 10-digit phone number" : "",
        amount: !(Number(amount) > 0) ? "Enter an amount greater than 0" : "",
        year: !year ? "Select a year" : "",
        paymentMode: !paymentMode ? "Choose a payment mode" : "",
        raisedBy: !raisedBy.trim() ? "Enter who raised this donation" : "",
    };

    const show = (name) => (submitted || touched[name]) && Boolean(errors[name]);
    const helper = (name) => (show(name) ? errors[name] : " "); // " " keeps height stable

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);

        if (Object.values(errors).some(Boolean)) return;

        const payload = {
            donorName: donorName.trim(),
            donorLocality: donorLocality.trim(),
            phoneNumber,
            amount: Number(amount),
            year,
            paymentMode,
            raisedBy: raisedBy.trim(),
        };

        console.log(payload);

        // API Call Here
    };

    const handleClear = () => {
        setDonorName("");
        setDonorLocality("");
        setPhoneNumber("");
        setAmount("");
        setYear("");
        setPaymentMode("");
        setRaisedBy("");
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
                    sx={{ fontWeight: 700, color: BRAND, lineHeight: 1.3 }}
                >
                    New donation / புதிய நன்கொடை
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
                    <Field
                        label="Donor name / நன்கொடையாளர் பெயர்"
                        htmlFor="donorName"
                        required
                        error={show("donorName")}
                        sx={span(1, 3)}
                    >
                        <TextField
                            id="donorName"
                            fullWidth
                            placeholder="e.g. Ramesh Kumar"
                            autoComplete="name"
                            value={donorName}
                            onChange={(e) => setDonorName(e.target.value)}
                            onBlur={markTouched("donorName")}
                            error={show("donorName")}
                            helperText={helper("donorName")}
                            sx={inputSx}
                        />
                    </Field>

                    <Field
                        label="Donor locality / நன்கொடையாளர் இடம்"
                        htmlFor="donorLocality"
                        required
                        error={show("donorLocality")}
                        sx={span(1, 3)}
                    >
                        <TextField
                            id="donorLocality"
                            fullWidth
                            placeholder="e.g. R.S. Puram"
                            value={donorLocality}
                            onChange={(e) => setDonorLocality(e.target.value)}
                            onBlur={markTouched("donorLocality")}
                            error={show("donorLocality")}
                            helperText={helper("donorLocality")}
                            sx={inputSx}
                        />
                    </Field>

                    <Field
                        label="Mobile / தொலைபேசி எண்"
                        htmlFor="phoneNumber"
                        required
                        error={show("phoneNumber")}
                        sx={span(1, 2)}
                    >
                        <TextField
                            id="phoneNumber"
                            fullWidth
                            placeholder="10-digit mobile number"
                            type="tel"
                            autoComplete="tel-national"
                            value={phoneNumber}
                            onChange={(e) =>
                                setPhoneNumber(
                                    e.target.value.replace(/\D/g, "").slice(0, 10)
                                )
                            }
                            onBlur={markTouched("phoneNumber")}
                            error={show("phoneNumber")}
                            helperText={helper("phoneNumber")}
                            inputProps={{ inputMode: "numeric", maxLength: 10 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">+91</InputAdornment>
                                ),
                            }}
                            sx={inputSx}
                        />
                    </Field>

                    <Field
                        label="Amount / தொகை"
                        htmlFor="amount"
                        required
                        error={show("amount")}
                        sx={span(1, 2)}
                    >
                        <TextField
                            id="amount"
                            fullWidth
                            placeholder="0"
                            value={amount}
                            onChange={(e) =>
                                setAmount(e.target.value.replace(/[^\d.]/g, ""))
                            }
                            onBlur={markTouched("amount")}
                            error={show("amount")}
                            helperText={helper("amount")}
                            inputProps={{ inputMode: "decimal" }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">₹</InputAdornment>
                                ),
                            }}
                            sx={inputSx}
                        />
                    </Field>

                    <Field
                        label="Year / ஆண்டு"
                        htmlFor="year"
                        required
                        error={show("year")}
                        sx={span(1, 2)}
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
                            SelectProps={{
                                displayEmpty: true,
                                renderValue: (v) =>
                                    v || (
                                        <Box component="span" sx={{ color: "text.disabled" }}>
                                            Select year
                                        </Box>
                                    ),
                            }}
                            sx={inputSx}
                        >
                            {YEARS.map((y) => (
                                <MenuItem key={y} value={y}>
                                    {y}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Field>

                    <Field
                        label="Collected by / வசூலித்தவர்"
                        htmlFor="raisedBy"
                        required
                        error={show("raisedBy")}
                        sx={span(1, 3)}
                    >
                        <TextField
                            id="raisedBy"
                            fullWidth
                            placeholder="Name of the volunteer"
                            value={raisedBy}
                            onChange={(e) => setRaisedBy(e.target.value)}
                            onBlur={markTouched("raisedBy")}
                            error={show("raisedBy")}
                            helperText={helper("raisedBy")}
                            sx={inputSx}
                        />
                    </Field>

                    <Field
                        label="Payment mode / கட்டண முறை"
                        required
                        error={show("paymentMode")}
                        sx={span(2, 3)}
                    >
                        <ToggleButtonGroup
                            exclusive
                            fullWidth
                            aria-label="Payment mode"
                            value={paymentMode}
                            onChange={(_, value) => value && setPaymentMode(value)}
                            sx={{
                                height: 48,
                                "& .MuiToggleButton-root": {
                                    textTransform: "none",
                                    fontWeight: 600,
                                    color: "#3B2A2F",
                                    backgroundColor: SURFACE,
                                    borderColor: show("paymentMode") ? ERROR : BORDER,
                                    "&:hover": { backgroundColor: "#FDF5F7" },
                                    "&.Mui-selected": {
                                        color: "#FFFFFF",
                                        backgroundColor: BRAND,
                                        "&:hover": { backgroundColor: BRAND_DARK },
                                    },
                                    "&:first-of-type": { borderRadius: "8px 0 0 8px" },
                                    "&:last-of-type": { borderRadius: "0 8px 8px 0" },
                                },
                            }}
                        >
                            {PAYMENT_MODES.map((mode) => (
                                <ToggleButton key={mode} value={mode}>
                                    {mode}
                                </ToggleButton>
                            ))}
                        </ToggleButtonGroup>
                        <Typography
                            variant="caption"
                            sx={{
                                display: "block",
                                minHeight: 20,
                                mt: 0.5,
                                ml: 0.5,
                                color: ERROR,
                            }}
                        >
                            {show("paymentMode") ? errors.paymentMode : " "}
                        </Typography>
                    </Field>
                </Box>

                {/* Actions */}
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: { xs: "column-reverse", sm: "row" },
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
                            "&:hover": { backgroundColor: BRAND_DARK },
                        }}
                    >
                        Save donation
                    </Button>
                </Box>
            </Box>
        </Paper>
    );
};

export default DonationForm;