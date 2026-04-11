package com.examproctor.filter;

import com.examproctor.util.JsonUtil;
import javax.servlet.*;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;

/**
 * Authentication filter that checks for valid session before allowing API access.
 * Excludes /api/auth/* endpoints from authentication checks.
 */
public class AuthFilter implements Filter {

    @Override
    public void init(FilterConfig filterConfig) {}

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest httpReq = (HttpServletRequest) request;
        HttpServletResponse httpResp = (HttpServletResponse) response;

        // Skip auth check for OPTIONS (CORS preflight)
        if ("OPTIONS".equalsIgnoreCase(httpReq.getMethod())) {
            chain.doFilter(request, response);
            return;
        }

        // Skip auth check for auth endpoints
        String path = httpReq.getRequestURI();
        if (path.startsWith(httpReq.getContextPath() + "/api/auth/")) {
            chain.doFilter(request, response);
            return;
        }

        HttpSession session = httpReq.getSession(false);
        if (session == null || session.getAttribute("userId") == null) {
            JsonUtil.sendError(httpResp, 401, "Authentication required. Please login.");
            return;
        }

        chain.doFilter(request, response);
    }

    @Override
    public void destroy() {}
}
