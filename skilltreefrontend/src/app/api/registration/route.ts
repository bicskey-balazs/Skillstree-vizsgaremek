import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const LARAVEL_BASE = process.env.LARAVEL_API_URL;

    // We get the RAW bytes (the ArrayBuffer)
    const body = await req.arrayBuffer(); 

    const res = await fetch(`${LARAVEL_BASE}/register`, {
        method: "POST",
        headers: {
            // We MUST forward the exact content-type from the browser
            // because it contains the "boundary" ID that separates the fields.
            "content-type": req.headers.get("content-type") || "multipart/form-data",
            "accept": "application/json",
        },
        body: body, // Send the raw bytes
    });

    const data = await res.text();
    return new NextResponse(data, { status: res.status });
}

//a régi route ts
// const LARAVEL_BASE = process.env.LARAVEL_API_URL;

// export async function POST(req: Request) {
// 	if (!LARAVEL_BASE) {
// 		return NextResponse.json(
// 			{ message: "LARAVEL_API_URL nincs beállítva." },
// 			{ status: 500 },
// 		);
// 	}

// 	const body = await req.text();
// 	const res = await fetch(`${LARAVEL_BASE}/register`, {
// 		method: "POST",
// 		headers: {
// 			"content-type": req.headers.get("content-type") ?? "application/json",
// 			"accept": req.headers.get("accept") ?? "application/json",
			
// 		},
// 		body,
// 	});

// 	const data = await res.text();
// 	return new NextResponse(data, {
// 		status: res.status,
// 		headers: {
// 			"accept": res.headers.get("accept") ?? "application/json",
//             "content-type": res.headers.get("content-type") ?? "application/json",
// 		},
// 	});
// }
