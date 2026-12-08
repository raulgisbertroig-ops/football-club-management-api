package com.systemicr2.footballclubmanagementapi.util;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {

    // 1. Clave secreta (Debe ser muy larga para el algoritmo HS256)
    // En el futuro , esto no se pondra en el codigo, sino en variables de entorno ocultas.
    private final String SECRET_KEY = "footballclubmanagementapi_secreta_super_segura_para_dam_2026_minimo_32_caracteres";

    // 2. Tiempo de expiración (Ejemplo: 10 horas en milisegundos)
    private final long EXPIRATION_TIME = 1000 * 60 * 60 * 10;

    // 3. Método auxiliar: Prepara la llave criptográfica
    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(SECRET_KEY.getBytes());
    }

    // 4. Motor principal: Fabrica la pulsera VIP
    public String generateToken(String username) {
        return Jwts.builder()
                .setSubject(username) // PAYLOAD: Guardamos quién es el entrenador
                .setIssuedAt(new Date(System.currentTimeMillis())) // Fecha de creación (ahora)
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME)) // Fecha de caducidad
                .signWith(getSigningKey(), SignatureAlgorithm.HS256) // SIGNATURE: Firmamos con nuestra clave y el algoritmo
                .compact(); // Construye el String final con los famosos tres bloques separados por puntos
    }

    // 5. Lector: Extrae el nombre de usuario de dentro de la pulsera VIP
    public String extractUsername(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey()) // Usamos la misma llave secreta para abrirlo
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject(); // Recupera el "username· que guardamos en el Payload
    }

    // 6. Lector de caducidad: Extrae la fecha de expiración de la pulsera VIP
    public Date extractExpiration(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getExpiration();
    }

    // 7. Auxiliar: Comprueba si la fecha de expiración es anterior a este instante
    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    // 8. Validador oficial (T-81): Comprueba que el usuario coincide y el token no ha caducado
    public boolean validateToken(String token, org.springframework.security.core.userdetails.UserDetails userDetails) {
        final String username = extractUsername(token);
        return (username.equals(userDetails.getUsername()) && !isTokenExpired(token));
    }
}
