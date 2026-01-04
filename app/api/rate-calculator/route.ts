import { NextResponse } from "next/server"

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const md = searchParams.get("md")
    const cgm = searchParams.get("cgm")
    const o_pin = searchParams.get("o_pin")
    const d_pin = searchParams.get("d_pin")
    const ss = searchParams.get("ss")
    const pt = searchParams.get("pt")

    if (!md || !cgm || !o_pin || !d_pin || !ss || !pt) {
        return NextResponse.json({ error: "Missing required parameters" }, { status: 400 })
    }

    const apiUrl = `https://track.delhivery.com/api/kinko/v1/invoice/charges/.json?md=${md}&ss=${ss}&d_pin=${d_pin}&o_pin=${o_pin}&cgm=${cgm}&pt=${pt}`
    const token = process.env.DELHIVERY_API_TOKEN || ""

    try {
        const response = await fetch(apiUrl, {
            method: "GET",
            headers: {
                "Authorization": token,
                "Content-Type": "application/json",
            },
        })

        if (!response.ok) {
            const errorText = await response.text()
            return NextResponse.json({ error: `Delhivery API error: ${response.status}`, details: errorText }, { status: response.status })
        }

        const data = await response.json()
        return NextResponse.json(data)
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error", details: error instanceof Error ? error.message : "Unknown error" }, { status: 500 })
    }
}
