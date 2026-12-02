package com.saboriq.backend.service;

import com.saboriq.backend.dto.ProductoRequest;
import com.saboriq.backend.dto.ProductoResponse;
import com.saboriq.backend.entity.Categoria;
import com.saboriq.backend.entity.Producto;
import com.saboriq.backend.exception.RecursoNoEncontradoException;
import com.saboriq.backend.repository.CategoriaRepository;
import com.saboriq.backend.repository.MarcaRepository;
import com.saboriq.backend.repository.ProductoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductoServiceTest {

    @Mock
    private ProductoRepository productoRepository;

    @Mock
    private CategoriaRepository categoriaRepository;

    @Mock
    private MarcaRepository marcaRepository;

    @InjectMocks
    private ProductoService productoService;

    private Categoria categoriaPollos;

    @BeforeEach
    void setUp() {
        categoriaPollos = new Categoria();
        ReflectionTestUtils.setField(categoriaPollos, "id", 1L);
        categoriaPollos.setNombre("Pollos");
    }

    @Test
    @DisplayName("CP-01: Debe registrar un producto válido cuando la categoría existe")
    void guardarProducto_Exitoso() {
        ProductoRequest request = new ProductoRequest(
                "Cuarto de pollo", "Con papas y ensalada",
                new BigDecimal("21.90"), true, 1L, null
        );

        Producto guardado = new Producto();
        ReflectionTestUtils.setField(guardado, "id", 10L);
        guardado.setNombre(request.nombre());
        guardado.setDescripcion(request.descripcion());
        guardado.setPrecio(request.precio());
        guardado.setDisponible(true);
        guardado.setCategoria(categoriaPollos);

        when(categoriaRepository.findById(1L)).thenReturn(Optional.of(categoriaPollos));
        when(productoRepository.save(any(Producto.class))).thenReturn(guardado);

        ProductoResponse response = productoService.guardar(request);

        assertNotNull(response);
        assertEquals(10L, response.id());
        assertEquals("Cuarto de pollo", response.nombre());
        verify(productoRepository, times(1)).save(any(Producto.class));
    }

    @Test
    @DisplayName("CP-02: Debe lanzar RecursoNoEncontradoException si la categoría no existe")
    void guardarProducto_CategoriaInexistente() {
        ProductoRequest request = new ProductoRequest(
                "Lomo saltado", "Plato criollo",
                new BigDecimal("35.00"), true, 99L, null
        );

        when(categoriaRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> productoService.guardar(request));
        verify(productoRepository, never()).save(any());
    }

    @Test
    @DisplayName("CP-03: Debe lanzar IllegalArgumentException cuando el rango de precios es inválido")
    void buscarPorPrecio_RangoInvalido() {
        BigDecimal min = new BigDecimal("50.00");
        BigDecimal max = new BigDecimal("20.00");

        assertThrows(IllegalArgumentException.class, () -> productoService.buscarPorPrecio(min, max));
        verify(productoRepository, never()).buscarPorRangoPrecio(any(), any());
    }

    @Test
    @DisplayName("CP-04: Debe retornar productos ordenados cuando el rango de precios es válido")
    void buscarPorPrecio_RangoValido() {
        Producto p = new Producto();
        ReflectionTestUtils.setField(p, "id", 1L);
        p.setNombre("Chicha morada");
        p.setPrecio(new BigDecimal("7.00"));
        p.setDisponible(true);
        p.setCategoria(categoriaPollos);

        when(productoRepository.buscarPorRangoPrecio(new BigDecimal("5.00"), new BigDecimal("15.00")))
                .thenReturn(List.of(p));

        List<ProductoResponse> resultado = productoService.buscarPorPrecio(
                new BigDecimal("5.00"), new BigDecimal("15.00")
        );

        assertEquals(1, resultado.size());
        assertEquals("Chicha morada", resultado.get(0).nombre());
    }
}