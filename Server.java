import com.sun.net.httpserver.*;
import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;

public class Server {

    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);

        server.createContext("/", e -> handleFile(e, "index.html", "text/html"));
        server.createContext("/index.html", e -> handleFile(e, "index.html", "text/html"));
        server.createContext("/login.html", e -> handleFile(e, "login.html", "text/html"));
        server.createContext("/dashboard.html", e -> handleFile(e, "dashboard.html", "text/html"));
        server.createContext("/style.css", e -> handleFile(e, "style.css", "text/css"));
        server.createContext("/assets/app.js", e -> handleFile(e, "assets/app.js", "application/javascript"));

        server.createContext("/assets/images/", e -> {
            String path = e.getRequestURI().getPath().substring(1);
            handleFile(e, path, "image/svg+xml");
        });

        server.createContext("/api/products", e -> handleJsonApi(e, "products.json"));
        server.createContext("/api/messages", e -> handleJsonApi(e, "messages.json"));

        server.start();
        System.out.println("Serveur lancé sur http://localhost:8080");
    }

    static void handleJsonApi(HttpExchange exchange, String fileName) throws IOException {
        addCors(exchange);

        if (exchange.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }

        if (!Files.exists(Paths.get(fileName))) {
            Files.writeString(Paths.get(fileName), "[]");
        }

        if (exchange.getRequestMethod().equalsIgnoreCase("GET")) {
            String data = Files.readString(Paths.get(fileName));
            send(exchange, 200, data, "application/json");
            return;
        }

        if (exchange.getRequestMethod().equalsIgnoreCase("POST")) {
            String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            String oldData = Files.readString(Paths.get(fileName)).trim();

            if (oldData.equals("") || oldData.equals("[]")) {
                oldData = "[" + body + "]";
            } else {
                oldData = oldData.substring(0, oldData.length() - 1) + "," + body + "]";
            }

            Files.writeString(Paths.get(fileName), oldData);
            send(exchange, 200, "{\"success\":true}", "application/json");
            return;
        }

        send(exchange, 405, "{\"error\":\"Method not allowed\"}", "application/json");
    }

    static void handleFile(HttpExchange exchange, String path, String type) {
        try {
            byte[] data = Files.readAllBytes(Paths.get(path));
            exchange.getResponseHeaders().add("Content-Type", type + "; charset=UTF-8");
            exchange.sendResponseHeaders(200, data.length);
            OutputStream output = exchange.getResponseBody();
            output.write(data);
            output.close();
        } catch (Exception e) {
            try {
                String message = "Erreur: " + e.getMessage();
                exchange.sendResponseHeaders(404, message.getBytes().length);
                OutputStream output = exchange.getResponseBody();
                output.write(message.getBytes());
                output.close();
            } catch (Exception ignored) {}
        }
    }

    static void send(HttpExchange exchange, int status, String response, String type) throws IOException {
        addCors(exchange);
        byte[] data = response.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().add("Content-Type", type + "; charset=UTF-8");
        exchange.sendResponseHeaders(status, data.length);
        exchange.getResponseBody().write(data);
        exchange.getResponseBody().close();
    }

    static void addCors(HttpExchange exchange) {
        exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");
    }
}