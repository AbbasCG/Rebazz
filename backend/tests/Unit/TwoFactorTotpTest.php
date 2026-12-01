<?php

namespace Tests\Unit;

use App\Services\TwoFactorService;
use PHPUnit\Framework\TestCase;

/** Zuivere rekenkundige test (zonder database of Laravel): TOTP volgens RFC 6238, SHA-1, 6 cijfers. */
class TwoFactorTotpTest extends TestCase
{
    private const SECRET = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'; // ASCII "12345678901234567890", testgeheim uit RFC 6238

    public function test_codes_match_the_rfc_6238_test_vectors(): void
    {
        $tf = new TwoFactorService;
        $this->assertSame('287082', $tf->codeAt(self::SECRET, intdiv(59, 30)));
        $this->assertSame('081804', $tf->codeAt(self::SECRET, intdiv(1111111109, 30)));
        $this->assertSame('050471', $tf->codeAt(self::SECRET, intdiv(1111111111, 30)));
        $this->assertSame('005924', $tf->codeAt(self::SECRET, intdiv(1234567890, 30)));
    }

    public function test_a_code_works_once_and_only_inside_the_time_window(): void
    {
        $tf = new TwoFactorService;
        $now = 1111111109;
        $step = $tf->verifyTotp(self::SECRET, '081804', null, $now);
        $this->assertSame(intdiv($now, 30), $step);
        $this->assertNull($tf->verifyTotp(self::SECRET, '081804', $step, $now));        // dezelfde stap kan niet opnieuw
        $this->assertNotNull($tf->verifyTotp(self::SECRET, '081804', null, $now + 30)); // ±1 stap klokverschil
        $this->assertNull($tf->verifyTotp(self::SECRET, '081804', null, $now + 120));   // te oud
        $this->assertNull($tf->verifyTotp(self::SECRET, '12345', null, $now));          // geen 6 cijfers
    }
}
