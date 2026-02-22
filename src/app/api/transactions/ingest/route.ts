import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { v4 as uuidv4 } from 'uuid';

// Security: Simple key check (can be upgraded to JWT for production)
const INGEST_API_KEY = process.env.INGEST_API_KEY || 'secret_salaar_key';

export async function POST(req: Request) {
    try {
        const authHeader = req.headers.get('x-api-key');
        if (authHeader !== INGEST_API_KEY) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const {
            transaction_id,
            amount,
            sender_account, // account_number
            receiver_account, // account_number
            device_id,
            ip_address,
            location_city,
            location_country,
            currency = 'INR'
        } = body;

        if (!amount || !sender_account || !receiver_account) {
            return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 });
        }

        // 1. Resolve or Create Accounts
        const resolveAccount = async (accNum: string) => {
            let { data: acc, error } = await supabase
                .from('accounts')
                .select('id')
                .eq('account_number', accNum)
                .single();

            if (!acc) {
                // Auto-create account if it doesn't exist (typical for new systems)
                const { data: newAcc, error: createError } = await supabase
                    .from('accounts')
                    .insert({
                        account_number: accNum,
                        owner_name: `User ${accNum.slice(-4)}`,
                        balance: 10000, // Default starting balance
                        risk_score: 0,
                        account_type: 'SAVINGS'
                    })
                    .select('id')
                    .single();

                if (createError) throw new Error(`Failed to create account ${accNum}: ${createError.message}`);
                return newAcc.id;
            }
            return acc.id;
        };

        const fromId = await resolveAccount(sender_account);
        const toId = await resolveAccount(receiver_account);

        // 2. Insert Transaction
        const { data: tx, error: txError } = await supabase
            .from('transactions')
            .insert({
                id: transaction_id || uuidv4(),
                from_account_id: fromId,
                to_account_id: toId,
                amount,
                currency,
                device_id,
                ip_address,
                location_city,
                location_country,
                timestamp: new Date().toISOString()
            })
            .select()
            .single();

        if (txError) {
            return NextResponse.json({ success: false, message: txError.message }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            message: 'Transaction ingested and processed',
            transaction: tx
        });

    } catch (error: any) {
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}
