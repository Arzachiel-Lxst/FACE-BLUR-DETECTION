use tower_http::cors::{CorsLayer, Any};
use axum::http::Method;

mod errors;
mod routes;

use routes::api_router;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    println!("Starting Face Blur Detection Backend...");
    println!("Note: Frontend handles face detection using face-api.js\n");

    // Build router with CORS for frontend
    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods([Method::GET, Method::POST])
        .allow_headers(Any);

    let app = api_router()
        .layer(cors);

    // Start server
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000")
        .await?;
    
    println!("Backend server running at http://127.0.0.1:3000");
    println!("API Endpoints:");
    println!("   GET http://127.0.0.1:3000/api/health");
    println!("\nStart frontend: cd frontend && npm run dev");
    println!("Then open http://localhost:5173\n");

    axum::serve(listener, app).await?;

    Ok(())
}
