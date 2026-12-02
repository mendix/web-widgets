// Pins a time zone with daylight saving time so date arithmetic around DST changes is tested on every machine.
module.exports = () => {
    process.env.TZ = "Europe/Amsterdam";
};
