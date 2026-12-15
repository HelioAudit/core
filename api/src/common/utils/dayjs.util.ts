import utc = require("dayjs/plugin/utc");
import { dayjs } from "./dayjs-instance";

dayjs.extend(utc);

export { dayjs };