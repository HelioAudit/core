import { Injectable } from "@nestjs/common";

@Injectable()
export class AppService {
    /**
     * Get the health status of the application.
     * @returns {Object} - The health status of the application.
     */
    getHealth() {
        return {
            status: "ok",
            service: "helioaudit-api",
        };
    }
}
