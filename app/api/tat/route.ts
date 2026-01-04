import { NextResponse } from "next/server"

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const origin_pin = searchParams.get("origin_pin")
    const destination_pin = searchParams.get("destination_pin")
    const mot = searchParams.get("mot") // E or S

    if (!origin_pin || !destination_pin || !mot) {
        return NextResponse.json({ error: "Missing required parameters" }, { status: 400 })
    }

    // Using track.delhivery.com as it's the standard production endpoint matching other routes
    const apiUrl = `https://track.delhivery.com/api/dc/expected_tat?origin_pin=${origin_pin}&destination_pin=${destination_pin}&mot=${mot}`

    // Ensure "Token " prefix is handled based on how the ENV variable is stored. 
    // If ENV has "Token " prefix, use as is. If not, add it. 
    // Based on rate-calculator implementation which uses token directly, likely the ENV includes "Token " or the other API doesn't need it.
    // However, dc/expected_tat specifically usually requires "Token <token>".
    // I will try to be robust.

    let token = process.env.DELHIVERY_API_TOKEN || ""
    if (!token.startsWith("Token ")) {
        token = `Token ${token}`
    }

    try {
        const response = await fetch(apiUrl, {
            method: "GET",
            headers: {
                "Authorization": token,
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
        })

        if (!response.ok) {
            const errorText = await response.text()
            return NextResponse.json({ error: `Delhivery TAT API error: ${response.status}`, details: errorText }, { status: response.status })
        }

        const data = await response.json()
        return NextResponse.json(data)
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error", details: error instanceof Error ? error.message : "Unknown error" }, { status: 500 })
    }
}
