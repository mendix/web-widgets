import type { MXSessionLocale } from "../typings/global";

// The calendar formats dates with the locale of the Mendix session; without it, date-fns has no
// month or weekday names. This is the en-US locale a Mendix app provides.
const locale: MXSessionLocale = {
    code: "en_US",
    languageTag: "en-US",
    firstDayOfWeek: 0,
    dates: {
        weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        shortWeekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        months: [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December"
        ],
        shortMonths: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        abbreviatedMonths: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        abbreviatedShortMonths: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        dayPeriods: ["AM", "PM"],
        eras: ["BC", "AD"]
    },
    patterns: { date: "M/d/yyyy", datetime: "M/d/yyyy, h:mm a", time: "h:mm a" },
    numbers: { decimalSeparator: ".", groupingSeparator: ",", minusSign: "-" }
};

window.mx = { session: { sessionData: { locale } } };
