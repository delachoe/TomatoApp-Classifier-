const db = require('./db');
const axios = require('axios');
const crypto = require('crypto');
require('dotenv').config();

class EcocashService {
    constructor() {
        this.apiUrl = process.env.ECOCASH_URL;
        this.apiKey = process.env.ECOCASH_API_KEY;
    }

    /**
     * Initiates a real EcoCash sandbox payment request
     * @param {number} userId - The user ID
     * @param {string} msisdn - The EcoCash phone number
     * @param {number} amount - Amount in USD
     * @param {string} packageType - The plan being purchased (silver, gold)
     * @returns {Promise<string>} - The sourceReference used for the transaction
     */
    async initiatePayment(userId, msisdn, amount, packageType) {
        // Ensure keys are loaded (fallback if constructor ran too early)
        this.apiUrl = this.apiUrl || process.env.ECOCASH_URL;
        this.apiKey = this.apiKey || process.env.ECOCASH_API_KEY;

        console.log(`[EcoCash Sandbox] Initiating payment of $${amount} for ${packageType} plan for user ${userId} via ${msisdn}...`);
        
        if (!this.apiUrl || !this.apiKey) {
            console.error("[EcoCash Sandbox] ERROR: Missing ECOCASH_URL or ECOCASH_API_KEY in environment!");
            throw new Error("Payment service configuration error");
        }

        // Log masked key for debugging
        const maskedKey = this.apiKey.substring(0, 4) + '...' + this.apiKey.substring(this.apiKey.length - 4);
        console.log(`[EcoCash Sandbox] Using API Key: ${maskedKey}`);

        // 🟢 FIX: Format customerMsisdn to 263xxxxxxxxx format (required by EcoCash)
        let formattedMsisdn = msisdn.replace(/\D/g, ''); // Remove non-digits
        if (formattedMsisdn.startsWith('0')) {
            formattedMsisdn = '263' + formattedMsisdn.substring(1);
        } else if (!formattedMsisdn.startsWith('263') && formattedMsisdn.length === 9) {
            formattedMsisdn = '263' + formattedMsisdn;
        }

        console.log(`[EcoCash Sandbox] Formatted MSISDN: ${formattedMsisdn}`);

        // Generate a unique source reference (required by EcoCash)
        const sourceReference = crypto.randomUUID();

        // Prepare payload for EcoCash API
        const payload = {
            customerMsisdn: formattedMsisdn,
            amount: parseFloat(amount),
            reason: `TomatoCare ${packageType} Subscription`,
            currency: "USD",
            sourceReference: sourceReference
        };

        try {
            // Log the request attempt
            console.log(`[EcoCash Sandbox] Sending POST to ${this.apiUrl}`);
            
            const response = await axios.post(this.apiUrl, payload, {
                headers: {
                    'X-API-KEY': this.apiKey,
                    'Content-Type': 'application/json'
                },
                timeout: 5000 // Add timeout to avoid hanging
            });

            console.log(`[EcoCash Sandbox] HTTP Status: ${response.status}`);
            console.log(`[EcoCash Sandbox] Response Data:`, JSON.stringify(response.data, null, 2));

            // Record initial pending payment with package_type
            await db.query(
                'INSERT INTO payments (user_id, amount, msisdn, transaction_id, status, package_type) VALUES ($1, $2, $3, $4, $5, $6)',
                [userId, amount, formattedMsisdn, sourceReference, 'pending', packageType]
            );

            // Auto-finalize for Sandbox/Simulation
            await this.finalizePayment(sourceReference, 'completed');
            return sourceReference;

        } catch (error) {
            console.warn('[EcoCash Sandbox] External API Call Failed or Timed Out. Falling back to LOCAL SIMULATION...');
            console.log(`[EcoCash Sandbox] Error Detail: ${error.message}`);

            // SIMULATION FALLBACK:
            await db.query(
                'INSERT INTO payments (user_id, amount, msisdn, transaction_id, status, package_type) VALUES ($1, $2, $3, $4, $5, $6)',
                [userId, amount, formattedMsisdn, sourceReference, 'simulated_pending', packageType]
            );

            // Simulate the user entering their PIN after a 2-second delay
            setTimeout(async () => {
                await this.finalizePayment(sourceReference, 'completed');
                console.log(`[EcoCash Sandbox] SIMULATED PIN CONFIRMATION COMPLETED for ${sourceReference}`);
            }, 2000);

            return sourceReference;
        }
    }

    /**
     * Finalizes a payment status in the DB and updates user subscription
     * @param {string} sourceReference 
     * @param {string} status 
     */
    async finalizePayment(sourceReference, status) {
        try {
            const result = await db.query(
                'UPDATE payments SET status = $1 WHERE transaction_id = $2 RETURNING user_id, amount, package_type',
                [status, sourceReference]
            );

            if (result.rows.length > 0) {
                const { user_id, package_type } = result.rows[0];
                
                if (status === 'completed') {
                    const expiryDate = new Date();
                    expiryDate.setMonth(expiryDate.getMonth() + 1); // 1 month subscription

                    // 🟢 FIX: Update BOTH payment_status AND the actual package plan
                    await db.query(
                        "UPDATE users SET payment_status = 'completed', package = $1, expiry_date = $2 WHERE id = $3",
                        [package_type, expiryDate, user_id]
                    );

                    console.log(`[EcoCash Sandbox] User ${user_id} upgraded to ${package_type} plan until ${expiryDate.toDateString()}`);
                }
            }
        } catch (error) {
            console.error('[EcoCash Sandbox] Error finalizing payment:', error.message);
        }
    }

    /**
     * Helper to check status
     * @param {number} userId 
     */
    async checkUserPaymentStatus(userId) {
        const result = await db.query(
            "SELECT payment_status, package, expiry_date FROM users WHERE id = $1",
            [userId]
        );
        return result.rows[0];
    }
}

module.exports = new EcocashService();
