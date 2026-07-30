import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class SmartAlignService {

    // Simple and safe method
    getAlignClass(value: any): string {
        try {
            // Step 1: Empty values - center align
            if (this.isEmpty(value)) {
                return 'text-center';
            }

            const strValue = String(value).trim();

            // Step 2: Placeholders - center align
            if (this.isPlaceholder(strValue)) {
                return 'text-center';
            }

            // Step 3: Pure numbers - center align
            if (this.isPureNumber(strValue)) {
                return 'text-center';
            }

            // Step 4: Everything else - left align
            return 'text-left';

        } catch (error) {
            // Never fail - always return something safe
            return 'text-left';
        }
    }

    // Helper method - check if value is empty
    private isEmpty(value: any): boolean {
        return value === null ||
            value === undefined ||
            value === '' ||
            (typeof value === 'string' && value.trim() === '');
    }

    // Helper method - check if it's a placeholder
    private isPlaceholder(value: string): boolean {
        const placeholders = ['-', 'N/A', 'NA', '--', '---'];
        return placeholders.includes(value);
    }

    // Helper method - check if it's a pure number
    private isPureNumber(value: string): boolean {
        // Remove commas for numbers like 1,000
        const cleanValue = value.replace(/,/g, '');

        // Check if it's a valid number (integers or decimals)
        const num = Number(cleanValue);
        const isValidNumber = !isNaN(num) && isFinite(num);

        // Also check if string contains only numbers and optional decimal point
        const onlyNumbers = /^-?\d*\.?\d+$/.test(cleanValue);

        return isValidNumber && onlyNumbers;
    }
}